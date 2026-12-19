#pragma once

#include "tradestress/market.hpp"

#include <nlohmann/json.hpp>
#include <stdexcept>

namespace tradestress {

using Json = nlohmann::json;

struct Replay {
    Qty filled;
    Json run;
    Json checkpoints;
    Json verified_boundary;
};

struct Fork {
    Json boundary;
    std::optional<Policy> alternative;
};

class StaleCheckpoint : public std::runtime_error {
public:
    using std::runtime_error::runtime_error;
};

Replay replay(const Config& config, const Tape& tape, Policy policy, bool trace = true,
              const Fork* fork = nullptr);
Json tape_records(const Tape& tape);
std::size_t tape_event_count(const Tape& tape);
Json process_request(const Json& request);

}
