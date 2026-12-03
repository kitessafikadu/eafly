import test from "node:test"
import assert from "node:assert/strict"
import { extractIataCode, searchAirports } from "../lib/data/airports.ts"
import { filterSampleFlights, getSampleFlights } from "../lib/data/sample-flights.ts"
import { generatePricePrediction, predictForSpecificDate } from "../lib/ai/price-predictor.ts"
import { checkRateLimit } from "../lib/rate-limit.ts"

test("extractIataCode resolves codes and city names", () => {
  assert.equal(extractIataCode("New York (JFK)"), "JFK")
  assert.equal(extractIataCode("add"), "ADD")
  assert.equal(extractIataCode("Addis Ababa"), "ADD")
  assert.equal(extractIataCode(""), null)
})

test("searchAirports finds Ethiopian and global hubs", () => {
  const results = searchAirports("Addis")
  assert.ok(results.some((a) => a.code === "ADD"))
})

test("filterSampleFlights filters by origin, destination, and maxPrice", () => {
  const all = getSampleFlights()
  assert.ok(all.length >= 8)
  const addFlights = filterSampleFlights(all, { origin: "ADD" })
  assert.equal(addFlights.length, 1)
  assert.equal(addFlights[0].flight_number, "ET500")
})

test("generatePricePrediction is deterministic and returns quantile bounds", async () => {
  const futureDate = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString()
  const a = await generatePricePrediction("test-flight", 400, futureDate, 3, 20)
  const b = await generatePricePrediction("test-flight", 400, futureDate, 3, 20)
  assert.equal(a.predictedPrice, b.predictedPrice)
  assert.ok(a.factors.lowEstimate <= a.predictedPrice)
  assert.ok(a.factors.highEstimate >= a.predictedPrice)
})

test("predictForSpecificDate returns forecast series and recommendation", async () => {
  const targetDate = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  const forecast = await predictForSpecificDate({
    origin: "New York (JFK)",
    destination: "London (LHR)",
    targetDate,
    baselinePrice: 650,
  })
  assert.ok(forecast.series.length >= 4)
  assert.ok(["buy_now", "wait", "fair_price"].includes(forecast.targetPrediction.factors.recommendation))
})

test("checkRateLimit enforces window limit", () => {
  const key = `test-${Date.now()}`
  assert.equal(checkRateLimit(key, 2, 10_000).allowed, true)
  assert.equal(checkRateLimit(key, 2, 10_000).allowed, true)
  assert.equal(checkRateLimit(key, 2, 10_000).allowed, false)
})
