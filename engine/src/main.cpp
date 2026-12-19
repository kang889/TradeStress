#include "tradestress/simulator.hpp"

#include <iostream>
#include <stdexcept>
#include <string>

int main() {
    using tradestress::Json;
    try {
        constexpr std::size_t input_limit = 4 * 1024 * 1024;
        std::string input;
        char ch = 0;
        while (std::cin.get(ch)) {
            if (input.size() == input_limit) {
                throw std::invalid_argument("request exceeds engine byte limit");
            }
            input.push_back(ch);
        }
        const auto response = tradestress::process_request(Json::parse(input)).dump();
        if (response.size() > 24 * 1024 * 1024) {
            throw std::length_error("engine response exceeds byte limit");
        }
        std::cout << response << '\n';
        return 0;
    } catch (const tradestress::StaleCheckpoint&) {
        std::cerr << "Stale native checkpoint\n";
        std::cout << R"({"error":{"code":"stale_checkpoint","message":"Checkpoint state changed"}})" << '\n';
        return 4;
    } catch (const Json::exception&) {
        std::cerr << "Malformed engine request\n";
        std::cout << R"({"error":{"code":"invalid_request","message":"Malformed engine request"}})" << '\n';
        return 2;
    } catch (const std::invalid_argument& error) {
        std::cerr << error.what() << '\n';
        std::cout << Json{{"error", {{"code", "invalid_request"}, {"message", error.what()}}}}.dump() << '\n';
        return 2;
    } catch (const std::exception& error) {
        std::cerr << error.what() << '\n';
        std::cout << R"({"error":{"code":"engine_failure","message":"Simulation failed"}})" << '\n';
        return 3;
    }
}
