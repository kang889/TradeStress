#include "tradestress/market.hpp"

#include <algorithm>
#include <random>
#include <stdexcept>

namespace tradestress {

void Config::validate() const {
    if ((minutes != 5 && minutes != 30 && minutes != 60 && minutes != 120) ||
        initial < 100 || initial > 100000 || barrels < 1000 || barrels > 1000000 ||
        target < 1 || target > barrels / 1000 || shock < 1 || shock > 2000 ||
        basis < -1000 || basis > 1000 || initial + basis <= 0 || fee < 0 || fee > 100000 ||
        (scenario == Scenario::inventory_shock && !up && initial - shock <= std::max(0, -basis))) {
        throw std::invalid_argument("invalid scenario configuration");
    }
}

Tape generate(const Config& config) {
    config.validate();
    std::mt19937_64 rng(config.seed);
    const auto sample = [&](std::uint64_t bound) {
        // Reject the incomplete bucket so sampling is uniform across platforms.
        const auto threshold = (std::uint64_t{0} - bound) % bound;
        auto value = rng();
        while (value < threshold) {
            value = rng();
        }
        return static_cast<int>(value % bound);
    };
    const Second end = config.end();
    const Second start = config.start();
    const Second recovery = start + (end - start + 1) / 3;
    const Price floor = std::max(1, 1 - config.basis);
    Price reference = config.initial;
    Tape tape;
    tape.reserve(static_cast<std::size_t>(end) + 1);
    for (Second sec = 0; sec <= end; ++sec) {
        const bool shock = config.scenario == Scenario::inventory_shock && sec == end / 2;
        if (sec > 0) {
            reference += sample(3) - 1;
        }
        if (shock) {
            reference += config.up ? config.shock : -config.shock;
        }
        const bool clipped = reference < floor;
        reference = std::max(reference, floor);
        Frame frame{reference, sec == 0 ? MarkReason::open : shock ? MarkReason::shock : MarkReason::walk,
                    clipped, {}, {}};
        if (sec < end) {
            const bool crisis = config.scenario == Scenario::liquidity_crisis &&
                sec >= start && sec <= recovery;
            const auto base_id = static_cast<OrderId>(sec * 16);
            for (int slot = 0; slot < 10; ++slot) {
                const auto side = slot < 5 ? Side::buy : Side::sell;
                const Price offset = (crisis ? 6 : 1) + slot % 5;
                const Price price = reference + (side == Side::buy ? -offset : offset);
                const Qty qty = crisis ? sample(3) : 3 + sample(8);
                if (qty > 0 && price > 0) {
                    frame.quotes.push_back({base_id + static_cast<OrderId>(slot) + 1, side, qty, price, false});
                }
            }
            const auto noise_side = sample(2) == 0 ? Side::buy : Side::sell;
            const auto noise_qty = sample(4);
            if (noise_qty > 0) {
                frame.noise = Order{base_id + 11, noise_side, noise_qty, {}, true};
            }
        }
        tape.push_back(std::move(frame));
    }
    return tape;
}

Tape golden_tape(const Config& config, Price terminal, const Order& bid) {
    Tape result(static_cast<std::size_t>(config.end()) + 1,
                Frame{config.initial, MarkReason::fixture, false, {}, {}});
    result[static_cast<std::size_t>(config.start())].quotes.push_back(bid);
    result.back().mark = terminal;
    return result;
}

}
