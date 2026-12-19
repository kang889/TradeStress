#include "tradestress/simulator.hpp"

#include <benchmark/benchmark.h>

#include <array>
#include <chrono>
#include <iostream>
#include <string_view>
#include <vector>

using namespace tradestress;

namespace {

constexpr std::size_t batch_size = 512;
constexpr std::array<std::string_view, 8> operations{
    "limit_add", "limit_add", "limit_add", "fifo_ioc_sweep", "cancel_partial",
    "bounded_ioc_expiry", "cancel_resting", "empty_ioc",
};

Qty action(OrderBook& book, OrderId base, std::size_t operation) {
    switch (operation) {
        case 0: return book.submit({base, Side::buy, 6, 8000, false});
        case 1: return book.submit({base + 1, Side::buy, 7, 8000, false});
        case 2: return book.submit({base + 2, Side::buy, 10, 7999, false});
        case 3: return book.submit({base + 3, Side::sell, 8, {}, true});
        case 4: return book.cancel(base + 1);
        case 5: return book.submit({base + 4, Side::sell, 12, 8000, true});
        case 6: return book.cancel(base + 2);
        default: return book.submit({base + 5, Side::sell, 5, {}, true});
    }
}

void matching(benchmark::State& state) {
    for (auto ignored : state) {
        benchmark::DoNotOptimize(ignored);
        state.PauseTiming();
        bool valid;
        {
            OrderBook book;
            state.ResumeTiming();
            for (std::size_t cycle = 0; cycle < batch_size; ++cycle) {
                const auto base = static_cast<OrderId>(cycle * 6 + 1);
                for (std::size_t operation = 0; operation < operations.size(); ++operation) {
                    benchmark::DoNotOptimize(action(book, base, operation));
                }
            }
            state.PauseTiming();
            valid = book.valid() && book.bid_depth() == 0;
        }
        state.ResumeTiming();
        if (!valid) {
            state.SkipWithError("matching workload left unexpected live orders");
        }
    }
    state.SetItemsProcessed(state.iterations() * batch_size * operations.size());
}

void replay_native(benchmark::State& state) {
    Config config;
    config.barrels = 60000;
    config.target = 60;
    const auto tape = generate(config);
    for (auto ignored : state) {
        benchmark::DoNotOptimize(ignored);
        const auto result = replay(config, tape, Policy::liquidity_aware, false);
        benchmark::DoNotOptimize(result.filled);
    }
    state.SetItemsProcessed(state.iterations() * tape_event_count(tape));
}

void latency_samples() {
    using Clock = std::chrono::steady_clock;
    using Ns = std::chrono::nanoseconds;
    struct Sample { int repeat; std::string_view operation; std::int64_t ns; };
    std::vector<Sample> samples;
    constexpr std::size_t cycles = 8192;
    constexpr int repeats = 5;
    samples.reserve(repeats * cycles * 2);
    for (int repeat = 0; repeat < repeats; ++repeat) {
        OrderBook book;
        for (std::size_t cycle = 0; cycle < cycles; ++cycle) {
            const auto base = static_cast<OrderId>(cycle * 6 + 1);
            const std::size_t sampled = (cycle + static_cast<std::size_t>(repeat)) % operations.size();
            for (std::size_t operation = 0; operation < operations.size(); ++operation) {
                if (operation == sampled) {
                    const auto start = Clock::now();
                    benchmark::DoNotOptimize(action(book, base, operation));
                    const auto elapsed = std::chrono::duration_cast<Ns>(Clock::now() - start).count();
                    samples.push_back({repeat, operations[operation], elapsed});
                } else {
                    benchmark::DoNotOptimize(action(book, base, operation));
                }
            }
        }
        for (std::size_t i = 0; i < cycles; ++i) {
            const auto start = Clock::now();
            const auto elapsed = std::chrono::duration_cast<Ns>(Clock::now() - start).count();
            samples.push_back({repeat, "clock_pair", elapsed});
        }
    }
    std::cout << "repeat,operation,latency_ns\n";
    for (const auto& item : samples) {
        std::cout << item.repeat << ',' << item.operation << ',' << item.ns << '\n';
    }
}

BENCHMARK(matching)->UseRealTime()->Unit(benchmark::kMillisecond);
BENCHMARK(replay_native)->UseRealTime()->Unit(benchmark::kMillisecond);

}

int main(int argc, char** argv) {
    if (argc == 2 && std::string_view(argv[1]) == "--latency") {
        latency_samples();
        return 0;
    }
    benchmark::Initialize(&argc, argv);
    if (benchmark::ReportUnrecognizedArguments(argc, argv)) {
        return 1;
    }
    benchmark::RunSpecifiedBenchmarks();
    benchmark::Shutdown();
}
