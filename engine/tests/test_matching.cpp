#include "tradestress/order_book.hpp"

#include <catch2/catch_test_macros.hpp>

#include <random>
#include <stdexcept>

using namespace tradestress;

TEST_CASE("A sell sweeps best bids in FIFO order and retains partial priority") {
    OrderBook book;
    book.submit({1, Side::buy, 4, 100, false});
    book.submit({2, Side::buy, 3, 101, false});
    book.submit({3, Side::buy, 5, 101, false});
    std::vector<Match> fills;
    const auto record = [&](const Match& fill) { fills.push_back(fill); };
    CHECK(book.submit({4, Side::sell, 4, {}, true}, record) == 0);
    REQUIRE(fills.size() == 2);
    CHECK(fills[0].resting_id == 2);
    CHECK(fills[0].price == 101);
    CHECK(fills[0].qty == 3);
    CHECK(fills[0].depth_before == 8);
    CHECK(fills[0].depth_after == 5);
    CHECK(fills[1].resting_id == 3);
    CHECK(fills[1].qty == 1);
    CHECK(book.submit({5, Side::sell, 5, {}, true}, record) == 0);
    REQUIRE(fills.size() == 4);
    CHECK(fills[2].resting_id == 3);
    CHECK(fills[2].qty == 4);
    CHECK(fills[3].resting_id == 1);
    CHECK(fills[3].price == 100);
    CHECK(book.cancel(1) == 3);
    CHECK(book.cancel(1) == 0);
    CHECK(book.valid());
}

TEST_CASE("Price-bounded and empty IOCs leave an unmatched quantity") {
    OrderBook book;
    CHECK(book.submit({1, Side::buy, 4, {}, true}) == 4);
    book.submit({2, Side::sell, 3, 101, false});
    book.submit({3, Side::sell, 4, 102, false});
    CHECK(book.submit({4, Side::buy, 5, 101, true}) == 2);
    CHECK(book.depth(Side::sell) == std::vector<Depth>{{102, 4}});
    CHECK(book.depth(Side::buy).empty());
    CHECK(book.submit({5, Side::buy, 6, 102, false}) == 2);
    CHECK(book.depth(Side::buy) == std::vector<Depth>{{102, 2}});
    CHECK(book.valid());
}

TEST_CASE("Malformed and duplicate orders preserve the live priority queue") {
    OrderBook book;
    CHECK_THROWS_AS(book.submit({1, Side::buy, 0, 100, false}), std::invalid_argument);
    CHECK_THROWS_AS(book.submit({1, Side::buy, 1, 0, false}), std::invalid_argument);
    CHECK_THROWS_AS(book.submit({1, Side::buy, 1, {}, false}), std::invalid_argument);
    CHECK_THROWS_AS(book.submit({1, static_cast<Side>(-1), 1, 100, false}), std::invalid_argument);
    book.submit({1, Side::buy, 1, 100, false});
    CHECK_THROWS_AS(book.submit({1, Side::sell, 1, {}, true}), std::invalid_argument);
    CHECK(book.cancel(1) == 1);
    CHECK_THROWS_AS(book.submit({1, Side::buy, 1, 100, false}), std::invalid_argument);
    CHECK(book.valid());
}

TEST_CASE("Generated one-level books conserve order quantities") {
    std::mt19937 random(42);
    for (unsigned trial = 0; trial < 128; ++trial) {
        CAPTURE(trial);
        OrderBook book;
        const Qty first = 1 + random() % 30;
        const Qty second = 1 + random() % 30;
        const Qty request = 1 + random() % 80;
        book.submit({1, Side::buy, first, 100, false});
        book.submit({2, Side::buy, second, 101, false});
        Qty filled = 0;
        const Qty remaining = book.submit({3, Side::sell, request, {}, true}, [&](const Match& fill) {
            REQUIRE(fill.qty > 0);
            filled += fill.qty;
        });
        CHECK(filled == std::min(request, first + second));
        CHECK(request == filled + remaining);
        CHECK(first + second == filled + book.bid_depth());
        CHECK(book.valid());
    }
}
