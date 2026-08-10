import { bench, type BenchFunction } from 'vitest'

/** Shared settings keep benchmark runs comparable across files and machines. */
const BENCHMARK_OPTIONS = {
  time: 500,
  iterations: 100,
  warmupTime: 200,
  warmupIterations: 20,
} as const

export function benchmark(name: string, fn: BenchFunction): void {
  bench(name, fn, BENCHMARK_OPTIONS)
}
