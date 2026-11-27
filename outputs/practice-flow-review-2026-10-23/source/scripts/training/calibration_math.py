"""Aggregate timing summaries, with equal weight per profile."""
import math
import statistics

def summarize(owner_times):
    means = [statistics.mean(times) for times in owner_times.values()]
    profiles = len(means)
    questions = sum(map(len, owner_times.values()))
    benchmark = statistics.median(means)
    status = ('full' if profiles >= 20 and questions >= 40 else
              'provisional' if profiles >= 5 and questions >= 10 else 'insufficient')
    return dict(profiles=profiles, correctQuestions=questions,
                rawBenchmarkMs=benchmark, targetMs=math.ceil(benchmark / 10) * 10,
                status=status)
