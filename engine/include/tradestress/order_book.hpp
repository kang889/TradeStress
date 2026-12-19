#pragma once

#include <cstdint>
#include <functional>
#include <list>
#include <map>
#include <optional>
#include <unordered_map>
#include <unordered_set>
#include <vector>

namespace tradestress {

using Price = std::int32_t;
using Qty = std::int64_t;
using OrderId = std::uint32_t;

enum class Side { buy, sell };

struct Order {
    OrderId id;
    Side side;
    Qty qty;
    std::optional<Price> limit;
    bool ioc;
    bool operator==(const Order&) const = default;
};

struct Match {
    OrderId resting_id;
    Price price;
    Qty qty;
    Qty depth_before;
    Qty depth_after;
};

struct Depth {
    Price price;
    Qty qty;
    bool operator==(const Depth&) const = default;
};

class OrderBook {
public:
    OrderBook() = default;
    OrderBook(const OrderBook&) = delete;
    OrderBook& operator=(const OrderBook&) = delete;

    // The callback observes the book after each fill. Return the unmatched quantity.
    Qty submit(const Order& order, const std::function<void(const Match&)>& on_fill = {});
    Qty cancel(OrderId id);
    [[nodiscard]] std::vector<Depth> depth(Side side, std::size_t count = 5) const;
    [[nodiscard]] Qty bid_depth(Price minimum = 1) const;
    [[nodiscard]] std::vector<Order> orders() const;
    [[nodiscard]] bool valid() const;

private:
    struct Resting {
        OrderId id;
        Qty qty;
    };
    struct Level {
        Qty qty = 0;
        std::list<Resting> orders;
    };
    struct Location {
        Side side;
        Price price;
        std::list<Resting>::iterator order;
    };

    std::map<Price, Level, std::greater<>> bids_;
    std::map<Price, Level> asks_;
    std::unordered_map<OrderId, Location> resting_;
    std::unordered_set<OrderId> seen_;
};

}
