#include "tradestress/market.hpp"

#include <algorithm>
#include <stdexcept>

namespace tradestress {

std::string_view name(Policy policy) {
    switch (policy) {
        case Policy::immediate: return "immediate";
        case Policy::twap: return "twap";
        case Policy::liquidity_aware: return "liquidity_aware";
    }
    throw std::invalid_argument("invalid policy");
}

std::vector<Opportunity> schedule(Policy policy, Qty target, Second start, Second end) {
    std::vector<Opportunity> result;
    const Second window = end - start;
    if (target <= 0 || window <= 0) {
        return result;
    }
    if (policy == Policy::immediate) {
        result.push_back({start, target});
    } else if (policy == Policy::twap) {
        const auto count = static_cast<int>(std::min<Qty>(5, target));
        for (int i = 0; i < count; ++i) {
            result.push_back({start + i * window / count, target / count + (i < target % count)});
        }
    } else {
        const Second cadence = std::clamp(window / 10, 1, 60);
        for (Second time = start; time < end; time += cadence) {
            result.push_back({time, 0});
        }
        if (result.back().time != end - 1) {
            result.push_back({end - 1, 0});
        }
    }
    return result;
}

Plan decide(Policy policy, const Opportunity& slot, Qty remaining, Second start,
            Second end, Qty opportunities, const OrderBook& book) {
    if (policy != Policy::liquidity_aware) {
        const Qty depth = book.bid_depth();
        return {slot.slice, depth, depth, std::min(slot.slice, remaining), {},
                policy == Policy::immediate ? "immediate" : "twap_slice"};
    }

    const bool final = opportunities == 1;
    const Qty pace = (remaining + opportunities - 1) / opportunities;
    const auto bid = book.depth(Side::buy, 1);
    if (bid.empty()) {
        return {pace, 0, 0, 0, {}, "no_bid"};
    }
    const Second elapsed = slot.time - start;
    const Second window = end - start;
    const Price bound = final ? 10 : 2 + 8 * elapsed / window;
    const Price limit = std::max(1, bid.front().price - bound);
    const Qty depth = book.bid_depth(limit);
    const Qty cap = !final && 4 * elapsed < 3 * window ? (depth + 1) / 2 : depth;
    return {pace, depth, cap, std::min({remaining, pace, cap}), limit,
            cap < pace ? "liquidity_cap" : "paced"};
}

}
