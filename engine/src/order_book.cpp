#include "tradestress/order_book.hpp"

#include <algorithm>
#include <iterator>
#include <stdexcept>

namespace tradestress {

Qty OrderBook::submit(const Order& order, const std::function<void(const Match&)>& on_fill) {
    if (order.id == 0 || order.qty < 1 || order.qty > 1000 ||
        (order.side != Side::buy && order.side != Side::sell) ||
        (order.limit && *order.limit <= 0) || (!order.ioc && !order.limit)) {
        throw std::invalid_argument("invalid order");
    }
    if (!seen_.insert(order.id).second) {
        throw std::invalid_argument("duplicate order ID");
    }

    Qty remaining = order.qty;
    const auto match = [&](auto& opposite, auto price_allowed) {
        while (remaining > 0 && !opposite.empty()) {
            auto best = opposite.begin();
            const Price price = best->first;
            if (order.limit && !price_allowed(price, *order.limit)) {
                break;
            }
            auto& level = best->second;
            auto& resting = level.orders.front();
            const Qty traded = std::min(resting.qty, remaining);
            const Match fill{resting.id, price, traded, level.qty, level.qty - traded};
            resting.qty -= traded;
            level.qty -= traded;
            remaining -= traded;
            if (resting.qty == 0) {
                resting_.erase(resting.id);
                level.orders.pop_front();
                if (level.orders.empty()) {
                    opposite.erase(best);
                }
            }
            if (on_fill) {
                on_fill(fill);
            }
        }
    };
    const auto rest = [&](auto& same_side) {
        if (order.ioc || remaining == 0) {
            return;
        }
        auto& level = same_side[*order.limit];
        level.orders.push_back({order.id, remaining});
        level.qty += remaining;
        resting_.emplace(order.id, Location{order.side, *order.limit, std::prev(level.orders.end())});
    };
    if (order.side == Side::buy) {
        match(asks_, std::less_equal<>{});
        rest(bids_);
    } else {
        match(bids_, std::greater_equal<>{});
        rest(asks_);
    }
    return remaining;
}

Qty OrderBook::cancel(OrderId id) {
    auto entry = resting_.find(id);
    if (entry == resting_.end()) {
        return 0;
    }
    const auto& location = entry->second;
    const Qty cancelled = location.order->qty;
    const auto remove = [&](auto& side) {
        auto level = side.find(location.price);
        level->second.qty -= cancelled;
        level->second.orders.erase(location.order);
        if (level->second.orders.empty()) {
            side.erase(level);
        }
    };
    if (location.side == Side::buy) {
        remove(bids_);
    } else {
        remove(asks_);
    }
    resting_.erase(entry);
    return cancelled;
}

std::vector<Depth> OrderBook::depth(Side side, std::size_t count) const {
    std::vector<Depth> result;
    const auto read = [&](const auto& levels) {
        result.reserve(std::min(count, levels.size()));
        for (const auto& [price, level] : levels) {
            if (result.size() == count) {
                break;
            }
            result.push_back({price, level.qty});
        }
    };
    if (side == Side::buy) {
        read(bids_);
    } else {
        read(asks_);
    }
    return result;
}

Qty OrderBook::bid_depth(Price minimum) const {
    Qty total = 0;
    for (const auto& [price, level] : bids_) {
        if (price < minimum) {
            break;
        }
        total += level.qty;
    }
    return total;
}

std::vector<Order> OrderBook::orders() const {
    std::vector<Order> result;
    result.reserve(resting_.size());
    const auto read = [&](Side side, const auto& levels) {
        for (const auto& [price, level] : levels) {
            for (const auto& order : level.orders) {
                result.push_back({order.id, side, order.qty, price, false});
            }
        }
    };
    read(Side::buy, bids_);
    read(Side::sell, asks_);
    return result;
}

bool OrderBook::valid() const {
    if (!bids_.empty() && !asks_.empty() && bids_.begin()->first >= asks_.begin()->first) {
        return false;
    }
    std::size_t orders = 0;
    const auto check = [&](Side side, const auto& levels) {
        for (const auto& [price, level] : levels) {
            Qty total = 0;
            for (auto order = level.orders.begin(); order != level.orders.end(); ++order) {
                const auto location = resting_.find(order->id);
                if (order->qty <= 0 || location == resting_.end() ||
                    location->second.side != side || location->second.price != price ||
                    location->second.order != order || !seen_.contains(order->id)) {
                    return false;
                }
                total += order->qty;
                ++orders;
            }
            if (total <= 0 || total != level.qty) {
                return false;
            }
        }
        return true;
    };
    return check(Side::buy, bids_) && check(Side::sell, asks_) && orders == resting_.size();
}

}
