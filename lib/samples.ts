export type Sample = {
  language: string;
  title: string;
  code: string;
};

/**
 * Snippets used to seed a fresh session so the canvas is never empty on first load.
 * One is picked deterministically per session on the client.
 */
export const SAMPLES: Sample[] = [
  {
    language: "typescript",
    title: "use-debounce.ts",
    code: `import { useEffect, useState } from "react";

export function useDebounced<T>(value: T, delay = 200): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}`,
  },
  {
    language: "python",
    title: "chunked.py",
    code: `from itertools import islice


def chunked(iterable, size):
    """Yield successive chunks of \`size\` items."""
    iterator = iter(iterable)
    while chunk := list(islice(iterator, size)):
        yield chunk


print(list(chunked(range(7), 3)))`,
  },
  {
    language: "rust",
    title: "retry.rs",
    code: `use std::time::Duration;

pub fn retry<T, E>(attempts: u32, mut task: impl FnMut() -> Result<T, E>) -> Result<T, E> {
    let mut last = task();

    for attempt in 1..attempts {
        if last.is_ok() {
            return last;
        }
        std::thread::sleep(Duration::from_millis(100 * attempt as u64));
        last = task();
    }

    last
}`,
  },
  {
    language: "go",
    title: "worker.go",
    code: `package pool

import "sync"

// Run executes jobs across n workers and waits for all of them.
func Run(n int, jobs []func()) {
	var wg sync.WaitGroup
	queue := make(chan func())

	for i := 0; i < n; i++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for job := range queue {
				job()
			}
		}()
	}

	for _, job := range jobs {
		queue <- job
	}
	close(queue)
	wg.Wait()
}`,
  },
];

export function pickSample(): Sample {
  return SAMPLES[Math.floor(Math.random() * SAMPLES.length)];
}
