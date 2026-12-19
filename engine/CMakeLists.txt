cmake_minimum_required(VERSION 3.24)
project(TradeStress LANGUAGES CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

include(CTest)
include(FetchContent)
option(TRADESTRESS_SANITIZERS "Enable ASan and UBSan with GCC or Clang" OFF)
option(TRADESTRESS_BUILD_BENCHMARKS "Build native workload benchmarks" ON)

if(MSVC)
  add_compile_options(/W4 /permissive-)
else()
  add_compile_options(-Wall -Wextra -Wpedantic)
endif()

if(TRADESTRESS_SANITIZERS AND CMAKE_CXX_COMPILER_ID MATCHES "GNU|Clang" AND NOT MSVC)
  add_compile_options(-fsanitize=address,undefined -fno-omit-frame-pointer)
  add_link_options(-fsanitize=address,undefined)
endif()

FetchContent_Declare(nlohmann_json
  URL "https://codeload.github.com/nlohmann/json/tar.gz/refs/tags/v3.11.3"
  URL_HASH SHA256=0d8ef5af7f9794e3263480193c491549b2ba6cc74bb018906202ada498a79406)
FetchContent_MakeAvailable(nlohmann_json)
set(GOLDEN_FIXTURE_PATH "${CMAKE_CURRENT_SOURCE_DIR}/../data/fixtures/golden_a.json")
set_property(DIRECTORY APPEND PROPERTY CMAKE_CONFIGURE_DEPENDS "${GOLDEN_FIXTURE_PATH}")
file(READ "${GOLDEN_FIXTURE_PATH}" GOLDEN_FIXTURE)
configure_file(src/golden_fixture.hpp.in generated/golden_fixture.hpp @ONLY)

add_library(tradestress_core src/order_book.cpp src/market.cpp src/strategy.cpp src/simulator.cpp src/request.cpp)
target_include_directories(tradestress_core PUBLIC include)
target_include_directories(tradestress_core PRIVATE "${CMAKE_CURRENT_BINARY_DIR}/generated")
target_link_libraries(tradestress_core PUBLIC nlohmann_json::nlohmann_json)
add_executable(tradestress_cli src/main.cpp)
target_link_libraries(tradestress_cli PRIVATE tradestress_core)

if(TRADESTRESS_BUILD_BENCHMARKS)
  set(BENCHMARK_ENABLE_TESTING OFF CACHE BOOL "" FORCE)
  set(BENCHMARK_ENABLE_INSTALL OFF CACHE BOOL "" FORCE)
  FetchContent_Declare(google_benchmark
    URL "https://codeload.github.com/google/benchmark/tar.gz/refs/tags/v1.9.2"
    URL_HASH SHA256=409075176168dc46bbb81b74c1b4b6900385b5d16bfc181d678afb060d928bd3)
  FetchContent_MakeAvailable(google_benchmark)
  add_executable(tradestress_benchmarks benchmarks/benchmarks.cpp)
  target_link_libraries(tradestress_benchmarks PRIVATE tradestress_core benchmark::benchmark)
endif()

if(BUILD_TESTING)
  FetchContent_Declare(Catch2
    URL "https://codeload.github.com/catchorg/Catch2/tar.gz/refs/tags/v3.8.1"
    URL_HASH SHA256=18b3f70ac80fccc340d8c6ff0f339b2ae64944782f8d2fca2bd705cf47cadb79)
  FetchContent_MakeAvailable(Catch2)
  add_executable(tradestress_tests tests/test_matching.cpp tests/test_market.cpp tests/test_replay.cpp)
  target_link_libraries(tradestress_tests PRIVATE tradestress_core Catch2::Catch2WithMain)
  add_test(NAME matching COMMAND tradestress_tests)
endif()
