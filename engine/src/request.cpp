#include "tradestress/simulator.hpp"
#include "golden_fixture.hpp"

#include <algorithm>
#include <array>
#include <limits>
#include <stdexcept>
#include <string>

namespace tradestress {
namespace {

constexpr std::array config_keys{"schema_version", "scenario", "duration_minutes", "seed",
    "initial_price_ticks", "inventory_barrels", "hedge_contracts", "shock_direction",
    "shock_size_ticks", "basis_ticks", "fee_per_contract_cents"};

std::string read_string(const Json& input, const char* key, const char* fallback) {
    return input.contains(key) ? input.at(key).get<std::string>() : fallback;
}

std::int64_t bounded_int(const Json& item, const char* key, std::int64_t minimum, std::int64_t maximum) {
    if (!item.is_number_integer() || (item.is_number_unsigned() &&
        item.get<std::uint64_t>() > static_cast<std::uint64_t>(maximum))) {
        throw std::invalid_argument(std::string(key) + " must be a bounded integer");
    }
    const auto value = item.get<std::int64_t>();
    if (value < minimum || value > maximum) {
        throw std::invalid_argument(std::string(key) + " is out of range");
    }
    return value;
}

std::int64_t read_int(const Json& input, const char* key, std::int64_t default_value,
                      std::int64_t minimum, std::int64_t maximum) {
    return input.contains(key) ? bounded_int(input.at(key), key, minimum, maximum) : default_value;
}

Config read_config(const Json& input) {
    if (!input.is_object()) {
        throw std::invalid_argument("scenario_config must be an object");
    }
    for (const auto& [key, value] : input.items()) {
        if (std::ranges::find(config_keys, key) == config_keys.end()) {
            throw std::invalid_argument("unknown scenario config field");
        }
    }
    read_int(input, "schema_version", 1, 1, 1);
    Config c;
    const auto scenario = read_string(input, "scenario", "inventory_shock");
    if (scenario == "normal") {
        c.scenario = Scenario::normal;
    } else if (scenario == "liquidity_crisis") {
        c.scenario = Scenario::liquidity_crisis;
    } else if (scenario != "inventory_shock") {
        throw std::invalid_argument("unknown scenario");
    }
    const auto direction = read_string(input, "shock_direction", "down");
    if (direction != "down" && direction != "up") {
        throw std::invalid_argument("unknown shock direction");
    }
    c.up = direction == "up";
    c.minutes = static_cast<int>(read_int(input, "duration_minutes", c.minutes, 5, 120));
    c.seed = static_cast<std::uint32_t>(read_int(input, "seed", c.seed, 0, std::numeric_limits<std::uint32_t>::max()));
    c.initial = static_cast<Price>(read_int(input, "initial_price_ticks", c.initial, 100, 100000));
    c.barrels = static_cast<int>(read_int(input, "inventory_barrels", c.barrels, 1000, 1000000));
    c.target = read_int(input, "hedge_contracts", c.target, 1, 1000);
    c.shock = static_cast<Price>(read_int(input, "shock_size_ticks", c.shock, 1, 2000));
    c.basis = static_cast<Price>(read_int(input, "basis_ticks", c.basis, -1000, 1000));
    c.fee = static_cast<int>(read_int(input, "fee_per_contract_cents", c.fee, 0, 100000));
    c.validate();
    return c;
}

Json config_record(const Config& c) {
    const auto scenario = c.scenario == Scenario::normal ? "normal" :
        c.scenario == Scenario::liquidity_crisis ? "liquidity_crisis" : "inventory_shock";
    return {{"schema_version", 1}, {"scenario", scenario}, {"duration_minutes", c.minutes},
        {"seed", c.seed}, {"initial_price_ticks", c.initial}, {"inventory_barrels", c.barrels},
        {"hedge_contracts", c.target}, {"shock_direction", c.up ? "up" : "down"},
        {"shock_size_ticks", c.shock}, {"basis_ticks", c.basis}, {"fee_per_contract_cents", c.fee}};
}

Policy read_policy(const Json& item) {
    const auto& value = item.get_ref<const std::string&>();
    for (const auto policy : {Policy::immediate, Policy::twap, Policy::liquidity_aware}) {
        if (value == name(policy)) {
            return policy;
        }
    }
    throw std::invalid_argument("unknown execution policy");
}

Order read_order(const Json& raw, bool ioc) {
    if (!raw.is_array() || raw.size() != 4 || (raw[1] != "buy" && raw[1] != "sell") ||
        (ioc && !raw[3].is_null())) {
        throw std::invalid_argument("invalid tape order");
    }
    const auto id = static_cast<OrderId>(bounded_int(raw[0], "order id", 1, 120000));
    const auto qty = bounded_int(raw[2], "order quantity", 1, ioc ? 3 : 10);
    const auto side = raw[1] == "buy" ? Side::buy : Side::sell;
    std::optional<Price> limit;
    if (!ioc) {
        limit = static_cast<Price>(bounded_int(raw[3], "quote price", 1, 120000));
    }
    return {id, side, qty, limit, ioc};
}

Tape read_tape(const Json& records, const Config& config) {
    if (!records.is_array() || records.size() != static_cast<std::size_t>(config.end()) + 1) {
        throw std::invalid_argument("invalid tape length");
    }
    Tape tape;
    tape.reserve(records.size());
    for (const auto& row : records) {
        if (!row.is_array() || row.size() != 5 || !row[2].is_boolean() ||
            !row[3].is_array() || row[3].size() > 10) {
            throw std::invalid_argument("invalid tape record");
        }
        constexpr std::array reasons{"open", "walk", "shock", "fixture"};
        const auto reason = std::ranges::find(reasons, row[1].get<std::string>());
        if (reason == reasons.end()) {
            throw std::invalid_argument("unknown mark reason");
        }
        const auto mark = static_cast<Price>(bounded_int(row[0], "mark", std::max(1, 1 - config.basis), 120000));
        Frame frame{mark, static_cast<MarkReason>(reason - reasons.begin()), row[2].get<bool>(), {}, {}};
        for (const auto& entry : row[3]) {
            frame.quotes.push_back(read_order(entry, false));
        }
        if (!row[4].is_null()) {
            frame.noise = read_order(row[4], true);
        }
        tape.push_back(std::move(frame));
    }
    if (tape.front().mark != config.initial || !tape.back().quotes.empty() || tape.back().noise) {
        throw std::invalid_argument("invalid tape endpoints");
    }
    return tape;
}

}

Json process_request(const Json& request) {
    if (!request.is_object() || !request.contains("schema_version")) {
        throw std::invalid_argument("expected a versioned request object");
    }
    read_int(request, "schema_version", 1, 1, 1);
    const auto mode = request.at("mode").get<std::string>();
    Config config;
    Tape tape;
    Json fixture = nullptr;
    std::vector policies{Policy::immediate, Policy::twap, Policy::liquidity_aware};
    std::optional<Fork> fork;
    Json verified;
    if (mode == "fixture" && request.size() == 3 && request.at("fixture") == "golden_a") {
        const auto definition = Json::parse(golden_fixture);
        config = read_config(definition.at("config"));
        const auto& bid = definition.at("decision_bid");
        tape = golden_tape(config, definition.at("terminal_mark_ticks").get<Price>(),
            {bid.at("order_id").get<OrderId>(), Side::buy, bid.at("qty").get<Qty>(),
             bid.at("price_ticks").get<Price>(), false});
        fixture = "golden_a";
    } else if (mode == "compare" && request.size() == 3) {
        config = read_config(request.at("scenario_config"));
        tape = generate(config);
    } else if (mode == "branch" && request.size() == 8) {
        config = read_config(request.at("scenario_config"));
        fixture = request.at("fixture");
        if (!fixture.is_null() && fixture != "golden_a") {
            throw std::invalid_argument("unknown fixture");
        }
        tape = read_tape(request.at("market_records"), config);
        const auto original = read_policy(request.at("original_policy"));
        const auto& alternate = request.at("alternate_policy");
        policies = {original};
        fork = Fork{request.at("boundary"), alternate.is_null() ? std::nullopt : std::optional(read_policy(alternate))};
        if (fork->alternative == original) {
            throw std::invalid_argument("choose a different strategy or the null control");
        }
    } else {
        throw std::invalid_argument("unsupported request");
    }
    auto runs = Json::array();
    auto state = Json::object();
    for (const auto policy : policies) {
        auto result = replay(config, tape, policy, true, fork ? &*fork : nullptr);
        state[result.run.at("run_id").get<std::string>()] = std::move(result.checkpoints);
        runs.push_back(std::move(result.run));
        verified = std::move(result.verified_boundary);
    }
    return {{"schema_version", 1}, {"model_version", "1"}, {"scenario_config", config_record(config)},
            {"fixture", fixture}, {"market_tape", {{"seed", config.seed}, {"generator_version", "1"},
                {"event_count", tape_event_count(tape)}, {"records", tape_records(tape)}}},
            {"runs", std::move(runs)}, {"state", std::move(state)}, {"verified_boundary", std::move(verified)}};
}

}
