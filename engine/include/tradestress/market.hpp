#pragma once

#include "tradestress/order_book.hpp"

#include <string_view>

namespace tradestress {

using Second = int;
using Nanosecond = std::int64_t;
constexpr Nanosecond ns_per_second = 1'000'000'000;

enum class Scenario { normal, inventory_shock, liquidity_crisis };
enum class Policy { immediate, twap, liquidity_aware };
enum class MarkReason { open, walk, shock, fixture };

struct Config {
    Scenario scenario = Scenario::inventory_shock;
    int minutes = 60;
    std::uint32_t seed = 42;
    Price initial = 8000;
    int barrels = 10000;
    Qty target = 10;
    bool up = false;
    Price shock = 200;
    Price basis = 0;
    int fee = 0;

    [[nodiscard]] Second end() const { return minutes * 60; }
    [[nodiscard]] Second start() const { return 5 * end() / 12; }
    void validate() const;
};

struct Frame {
    Price mark = 0;
    MarkReason reason = MarkReason::walk;
    bool clipped = false;
    std::vector<Order> quotes;
    std::optional<Order> noise;
    bool operator==(const Frame&) const = default;
};

using Tape = std::vector<Frame>;
Tape generate(const Config& config);
Tape golden_tape(const Config& config, Price terminal, const Order& bid);
std::string_view name(Policy policy);

struct Opportunity {
    Second time;
    Qty slice;
    bool operator==(const Opportunity&) const = default;
};

struct Plan {
    Qty pace;
    Qty depth;
    Qty cap;
    Qty qty;
    std::optional<Price> limit;
    std::string_view reason;
};

std::vector<Opportunity> schedule(Policy policy, Qty target, Second start, Second end);
Plan decide(Policy policy, const Opportunity& slot, Qty remaining, Second start,
            Second end, Qty opportunities, const OrderBook& book);

}
