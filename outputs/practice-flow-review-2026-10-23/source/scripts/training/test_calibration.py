import unittest
from calibration_math import summarize

class CalibrationTests(unittest.TestCase):
    def test_equal_profile_weight_not_pooled_question_weight(self):
        row = summarize({'many':[100]*9+[1100], 'b':[1000]*2,
                         'c':[1100]*2, 'd':[1200]*2, 'e':[1300]*2})
        self.assertEqual(row['rawBenchmarkMs'],1100)
        self.assertEqual(row['status'],'provisional')
        self.assertEqual(row['profiles'],5)
        self.assertEqual(row['correctQuestions'],18)

    def test_both_sample_requirements_and_execution_rounding(self):
        self.assertEqual(summarize({i:[1001] for i in range(5)})['status'],'insufficient')
        row=summarize({i:[1001]*2 for i in range(5)})
        self.assertEqual(row['status'],'provisional')
        self.assertEqual(row['targetMs'],1010)
        self.assertEqual(summarize({i:[1000]*2 for i in range(20)})['status'],'full')
        self.assertEqual(summarize({i:[1000] for i in range(20)})['status'],'provisional')
        self.assertEqual(summarize({i:[1000]*10 for i in range(4)})['status'],'insufficient')

if __name__ == '__main__': unittest.main()
