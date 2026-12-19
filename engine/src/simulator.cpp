#include "tradestress/simulator.hpp"

#include <algorithm>
#include <array>
#include <string>
#include <stdexcept>

namespace tradestress {
namespace {

constexpr std::array mark_reasons{"open", "walk", "shock", "fixture"};

Json levels(const std::vector<Depth>& depth) {
    auto output = Json::array();
    for (const auto& [price, qty] : depth) {
        output.push_back({{"price_ticks", price}, {"qty", qty}});
    }
    return output;
}

Json book_view(const OrderBook& book) {
    const auto bids = book.depth(Side::buy);
    const auto asks = book.depth(Side::sell);
    return {{"bids", levels(bids)}, {"asks", levels(asks)},
            {"best_bid_ticks", bids.empty() ? Json(nullptr) : Json(bids.front().price)},
            {"best_ask_ticks", asks.empty() ? Json(nullptr) : Json(asks.front().price)}};
}

Json quote(const Order& order) {
    return {order.id, order.side == Side::buy ? "buy" : "sell", order.qty,
            order.limit ? Json(*order.limit) : Json(nullptr)};
}

}

Json tape_records(const Tape& tape) {
    auto output = Json::array();
    for (const auto& frame : tape) {
        auto quotes = Json::array();
        for (const auto& order : frame.quotes) {
            quotes.push_back(quote(order));
        }
        output.push_back({frame.mark, mark_reasons.at(static_cast<std::size_t>(frame.reason)),
                          frame.clipped, std::move(quotes), frame.noise ? quote(*frame.noise) : Json(nullptr)});
    }
    return output;
}

std::size_t tape_event_count(const Tape& tape) {
    std::size_t count = 0;
    std::size_t previous = 0;
    for (const auto& frame : tape) {
        count += 1 + (&frame == &tape.back() ? 0 : previous) + frame.quotes.size() + frame.noise.has_value();
        previous = frame.quotes.size();
    }
    return count;
}

Replay replay(const Config& config, const Tape& tape, Policy policy, bool trace, const Fork* fork) {
    const Second end = config.end();
    const Second start = config.start();
    if (tape.size() != static_cast<std::size_t>(end) + 1) {
        throw std::invalid_argument("tape length does not match deadline");
    }
    OrderBook book;
    auto schedule_slots = schedule(policy, config.target, start, end);
    Policy active = policy;
    Second active_start = start;
    std::size_t next_slot = 0;
    std::size_t decision_index = 0;
    bool switched = false;
    Json verified;
    Qty filled = 0;
    std::int64_t sequence = 0;
    Price prior_mark = config.initial;
    auto events = Json::array();
    auto decisions = Json::array();
    auto fills = Json::array();
    auto snapshots = Json::array();
    auto checkpoints = Json::object();
    auto cancellations = Json::array();

    for (Second second = 0; second <= end; ++second) {
        const auto& frame = tape[static_cast<std::size_t>(second)];
        const Nanosecond time = second * ns_per_second;
        const auto record = [&](const std::string& id, const char* kind, const char* source) {
            return Json{{"time_ns", time}, {"sequence", ++sequence},
                        {"event_id", id}, {"kind", kind}, {"source", source}};
        };
        const auto mark_id = "mark-" + std::to_string(second);
        auto current_mark = trace ? record(mark_id, "reference_update", "external") : Json{};
        if (trace) {
            current_mark.update({{"prior_mark_ticks", prior_mark}, {"mark_ticks", frame.mark},
                                 {"reason", mark_reasons.at(static_cast<std::size_t>(frame.reason))},
                                 {"clipped", frame.clipped}});
        }
        prior_mark = frame.mark;

        if (second > 0 && second < end) {
            auto cancelled = Json::array();
            for (const auto& order : tape[static_cast<std::size_t>(second - 1)].quotes) {
                const Qty qty = book.cancel(order.id);
                if (trace) {
                    ++sequence;
                    cancelled.push_back(qty);
                }
            }
            if (trace) {
                cancellations.push_back(std::move(cancelled));
            }
        }
        const auto first_quote_sequence = sequence + 1;
        std::unordered_set<OrderId> evidence_quotes;
        for (const auto& order : frame.quotes) {
            book.submit(order);
            if (trace) {
                ++sequence;
            }
        }
        if (frame.noise) {
            book.submit(*frame.noise);
            if (trace) {
                ++sequence;
            }
        }

        const auto snapshot = [&](const char* phase) {
            auto item = record("snapshot-" + std::to_string(sequence + 1), "snapshot", "system");
            item.update({{"mark_ticks", frame.mark}, {"book", book_view(book)},
                         {"filled_contracts", filled}, {"remaining_contracts", config.target - filled},
                         {"phase", phase}});
            snapshots.push_back(std::move(item));
        };

        const bool shock = frame.reason == MarkReason::shock;
        if (trace && (shock || frame.clipped || second == start || second == end ||
            (next_slot < schedule_slots.size() && schedule_slots[next_slot].time == second))) {
            events.push_back(current_mark);
        }
        if (trace && shock) {
            snapshot("shock");
        }

        while (filled < config.target && next_slot < schedule_slots.size() &&
               schedule_slots[next_slot].time == second) {
            const Qty remaining = config.target - filled;
            const auto index = decision_index++;
            const auto checkpoint = "checkpoint-" + std::to_string(index);

            if (trace) {
                snapshot("pre_decision");
                if (!switched) {
                    auto queues = Json::array();
                    for (const auto& order : book.orders()) {
                        queues.push_back(quote(order));
                    }
                    auto pending = Json::array();
                    for (std::size_t cursor = next_slot; cursor < schedule_slots.size(); ++cursor) {
                        const auto& next = schedule_slots[cursor];
                        pending.push_back({next.time, next.slice});
                    }
                    Json boundary{{"checkpoint_id", checkpoint}, {"decision_id", "decision-" + std::to_string(index)},
                        {"time_ns", time}, {"prior_filled_contracts", filled},
                        {"remaining_contracts", remaining}, {"sequence", sequence},
                        {"external_cursor", second}, {"scheduler_cursor", next_slot},
                        {"scheduler", std::move(pending)}, {"policy", name(active)},
                        {"mark_ticks", frame.mark}, {"deadline_ns", end * ns_per_second},
                        {"queues", std::move(queues)}};
                    if (fork && fork->boundary.at("checkpoint_id") == checkpoint) {
                        if (boundary != fork->boundary) {
                            throw StaleCheckpoint("Checkpoint state changed");
                        }
                        verified = boundary;
                        if (fork->alternative) {
                            active = *fork->alternative;
                            active_start = second;
                            schedule_slots = schedule(active, remaining, second, end);
                            next_slot = 0;
                            switched = true;
                        }
                    }
                    if (!switched) {
                        checkpoints[checkpoint] = std::move(boundary);
                    }
                }
            }

            const auto count = static_cast<Qty>(schedule_slots.size() - next_slot);
            const auto slot = schedule_slots[next_slot++];
            const auto plan = decide(active, slot, remaining, active_start, end, count, book);
            const auto id = (switched ? "alt-decision-" : "decision-") + std::to_string(index);
            const auto child = static_cast<OrderId>((switched ? 2'000'000 : 1'000'000) + index);
            if (trace) {
                auto decision = record(id, "child_decision", "strategy");
                decision.update({{"decision_id", id}, {"policy", name(active)},
                                 {"checkpoint_id", switched ? Json(nullptr) : Json(checkpoint)},
                                 {"remaining_contracts", remaining}, {"mark_ticks", frame.mark},
                                 {"book", book_view(book)}, {"opportunities", count},
                                 {"observed_bid_depth", plan.depth}, {"depth_cap", plan.cap},
                                 {"pace", plan.pace}, {"limit_ticks", plan.limit ? Json(*plan.limit) : Json(nullptr)},
                                 {"planned_qty", plan.qty}, {"reason", plan.reason}, {"mark_event_id", mark_id}});
                decisions.push_back(std::move(decision));
            }
            if (plan.qty == 0) {
                continue;
            }
            if (trace) {
                auto submit = record("submit-" + std::to_string(child), "submit", "strategy");
                submit.update({{"child_order_id", child}, {"parent_order_id", "hedge-1"},
                               {"decision_id", id}, {"requested_qty", plan.qty}, {"side", "sell"},
                               {"time_in_force", "IOC"}, {"limit_ticks", plan.limit ? Json(*plan.limit) : Json(nullptr)},
                               {"arrival_mark_ticks", frame.mark}});
                events.push_back(std::move(submit));
            }
            const Qty unfilled = book.submit({child, Side::sell, plan.qty, plan.limit, true},
                [&](const Match& match) {
                    filled += match.qty;
                    if (!trace) {
                        return;
                    }
                    const auto resting_id = "quote-" + std::to_string(match.resting_id);
                    const auto order = std::ranges::find(frame.quotes, match.resting_id, &Order::id);
                    if (order == frame.quotes.end()) {
                        throw std::logic_error("missing resting order evidence");
                    }
                    if (evidence_quotes.insert(match.resting_id).second) {
                        events.push_back({{"time_ns", time}, {"sequence", first_quote_sequence + (order - frame.quotes.begin())},
                            {"event_id", resting_id}, {"kind", "background_add"}, {"source", "external"},
                            {"order_id", match.resting_id}, {"side", "buy"}, {"limit_ticks", *order->limit},
                            {"qty", order->qty}});
                    }
                    const auto fill_id = (switched ? "alt-fill-" : "fill-") + std::to_string(sequence + 1);
                    auto item = record(fill_id, "fill", "strategy");
                    item.update({{"fill_id", fill_id}, {"child_order_id", child}, {"resting_order_id", match.resting_id},
                        {"resting_event_id", resting_id}, {"decision_id", id}, {"fill_price_ticks", match.price},
                        {"fill_qty", match.qty}, {"arrival_mark_ticks", frame.mark}, {"depth_before", match.depth_before},
                        {"depth_after", match.depth_after}});
                    fills.push_back(std::move(item));
                    snapshot("fill");
                });
            if (trace && unfilled > 0) {
                auto expiry = record("expiry-" + std::to_string(child), "ioc_expire", "strategy");
                expiry.update({{"child_order_id", child}, {"decision_id", id}, {"unfilled_qty", unfilled},
                               {"reason", plan.limit && book.bid_depth() > 0 ? "price_bound" : "empty_or_exhausted"}});
                events.push_back(std::move(expiry));
                snapshot("expiry");
            }
        }

        if (trace && (second % 5 == 0 || second == start || second == end)) {
            snapshot("regular");
        }
        if (!book.valid()) {
            throw std::logic_error("order book invariant failed");
        }
    }

    if (!trace) {
        return {filled, {}, {}, {}};
    }
    if (fork && verified.is_null()) {
        throw StaleCheckpoint("Checkpoint does not exist");
    }
    const auto terminal_mark = tape.back().mark;
    events.push_back({{"event_id", "terminal"}, {"kind", "terminal"}, {"source", "system"},
        {"time_ns", end * ns_per_second}, {"sequence", ++sequence}, {"mark_ticks", terminal_mark},
        {"filled_contracts", filled}, {"unfilled_contracts", config.target - filled}});
    std::ranges::sort(events.get_ref<Json::array_t&>(), {},
        [](const Json& event) { return event.at("sequence").get<std::int64_t>(); });

    const auto run_id = switched ? std::string(name(active)) + "-alternative" : std::string(name(policy));
    Json result{{"run_id", run_id}, {"policy", name(active)}, {"decision_time_ns", start * ns_per_second},
        {"deadline_ns", end * ns_per_second}, {"initial_mark_ticks", tape[static_cast<std::size_t>(start)].mark},
        {"terminal_mark_ticks", terminal_mark}, {"decision_mark_event_id", "mark-" + std::to_string(start)},
        {"terminal_mark_event_id", "mark-" + std::to_string(end)}, {"decisions", std::move(decisions)},
        {"fills", std::move(fills)}, {"events", std::move(events)}, {"snapshots", std::move(snapshots)},
        {"filled_contracts", filled}, {"unfilled_contracts", config.target - filled}};
    return {filled, std::move(result),
            {{"checkpoints", std::move(checkpoints)}, {"cancel_qty", std::move(cancellations)}}, std::move(verified)};
}

}
