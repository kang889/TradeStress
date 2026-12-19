#include "tradestress/simulator.hpp"

#include <catch2/catch_test_macros.hpp>
#include <algorithm>

using namespace tradestress;

TEST_CASE("Golden tape matches eight real contracts and expires two") {
    const auto result = process_request({{"schema_version", 1}, {"mode", "fixture"}, {"fixture", "golden_a"}});
    REQUIRE(result.at("runs").size() == 3);
    const auto& run = result.at("runs").at(0);
    REQUIRE(run.at("fills").size() == 1);
    CHECK(run.at("fills").at(0).at("fill_price_ticks") == 7990);
    CHECK(run.at("filled_contracts") == 8);
    CHECK(run.at("unfilled_contracts") == 2);
    CHECK(run.at("terminal_mark_ticks") == 7800);
    CHECK(std::ranges::any_of(run.at("events"), [](const Json& event) {
        return event.at("kind") == "ioc_expire" && event.at("unfilled_qty") == 2;
    }));
}

TEST_CASE("Independent runs repeat and changing future tape leaves early decisions unchanged") {
    Config config;
    config.minutes = 5;
    config.target = 20;
    config.barrels = 20000;
    auto tape = generate(config);
    for (const auto policy : {Policy::immediate, Policy::twap, Policy::liquidity_aware}) {
        const auto first = replay(config, tape, policy);
        CHECK(first.run == replay(config, tape, policy).run);
        auto different = tape;
        for (auto it = different.begin() + 151; it != different.end(); ++it) {
            it->mark += 50;
            it->quotes.clear();
            it->noise.reset();
        }
        const auto second = replay(config, different, policy);
        for (const auto field : {"decisions", "fills"}) {
            auto through_cutoff = [&](const Json& run) {
                auto prefix = Json::array();
                for (const auto& item : run.at(field)) {
                    if (item.at("time_ns").get<Nanosecond>() <= 150 * ns_per_second) {
                        prefix.push_back(item);
                    }
                }
                return prefix;
            };
            CHECK(through_cutoff(first.run) == through_cutoff(second.run));
        }
    }
}

TEST_CASE("The native trust boundary rejects invalid quantities and noninteger JSON") {
    Json request{{"schema_version", 1}, {"mode", "compare"},
                 {"scenario_config", {{"inventory_barrels", 1000}}}};
    CHECK_THROWS(process_request(request));
    request["scenario_config"] = {{"duration_minutes", 5.0}};
    CHECK_THROWS(process_request(request));
    request["scenario_config"] = {{"seed", 4294967296ULL}};
    CHECK_THROWS(process_request(request));
}
