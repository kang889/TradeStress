#include "tradestress/market.hpp"

#include <catch2/catch_test_macros.hpp>

#include <numeric>

using namespace tradestress;

TEST_CASE("Tape generation repeats across runs, with one shock and a mark-only deadline") {
    Config config;
    config.minutes = 5;
    const auto tape = generate(config);
    REQUIRE(tape == generate(config));
    REQUIRE(tape.size() == 301);
    REQUIRE(tape.front().mark == 8000);
    REQUIRE(tape.back().quotes.empty());
    REQUIRE_FALSE(tape.back().noise);
    const auto offset = tape[150].mark - tape[149].mark;
    CHECK(offset >= -201);
    CHECK(offset <= -199);
    CHECK(tape[150].reason == MarkReason::shock);
    config.up = true;
    const auto up = generate(config);
    CHECK(up[150].mark - up[149].mark == offset + 400);
    CHECK(up[149] == tape[149]);
}

TEST_CASE("TWAP distributes the integer remainder without a deadline order") {
    const auto twap = schedule(Policy::twap, 12, 125, 300);
    REQUIRE(twap == std::vector<Opportunity>{{125, 3}, {160, 3}, {195, 2}, {230, 2}, {265, 2}});
    for (Qty target = 1; target <= 1000; ++target) {
        const auto slices = schedule(Policy::twap, target, 125, 300);
        CHECK(slices.back().time < 300);
        CHECK(std::accumulate(slices.begin(), slices.end(), Qty{0},
            [](Qty sum, const Opportunity& slot) { return sum + slot.slice; }) == target);
    }
}

TEST_CASE("Adaptive policy paces against visible depth and skips an empty bid") {
    auto slots = schedule(Policy::liquidity_aware, 100, 125, 300);
    CHECK(slots.back().time == 299);
    OrderBook book;
    CHECK(decide(Policy::liquidity_aware, slots.front(), 100, 125, 300, 12, book).reason == "no_bid");
    book.submit({1, Side::buy, 4, 100, false});
    book.submit({2, Side::buy, 7, 95, false});
    const auto first = decide(Policy::liquidity_aware, slots.front(), 100, 125, 300, 12, book);
    CHECK(first.pace == 9);
    CHECK(first.limit == 98);
    CHECK(first.depth == 4);
    CHECK(first.qty == 2);
    const auto last = decide(Policy::liquidity_aware, slots.back(), 98, 125, 300, 1, book);
    CHECK(last.limit == 90);
    CHECK(last.qty == 11);
}
