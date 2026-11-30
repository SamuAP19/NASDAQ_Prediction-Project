"""Classification scores for a fitted binary model (1 = up, 0 = down).

`test` and `train` are DataFrames with the model's features and the target column "y_ny".
Each score function returns a Series with one value for train and one for test.
"""
import numpy as np
import pandas as pd
from sklearn.metrics import f1_score, precision_score, recall_score

TARGET = "y_ny"


def _score(metric, model, test, train, **kwargs):
    scores = {}
    for name, data in (("train", train), ("test", test)):
        X = data[model.feature_names_in_]  # same columns and order as at fit; leaves the target out
        y = np.ravel(data[TARGET]).astype(int)  # ravel: works with flat and MultiIndex columns
        scores[name] = metric(y, model.predict(X), **kwargs)
    return pd.Series(scores)


def recall(model, test, train):
    """TP / (TP + FN): share of the real up days that the model found."""
    return _score(recall_score, model, test, train)


def precision(model, test, train):
    """TP / (TP + FP): share of the predicted up days that really went up."""
    return _score(precision_score, model, test, train)


def specificity(model, test, train):
    """TN / (TN + FP): share of the real down days that the model found."""
    return _score(recall_score, model, test, train, pos_label=0)  # recall of class 0


def sensitivity(model, test, train):
    """Another name for recall."""
    return recall(model, test, train)


def F1_Score(model, test, train):
    """Harmonic mean of precision and recall."""
    return _score(f1_score, model, test, train)


def results(model, test, train):
    """All the scores in one table: one row per score, columns train and test."""
    metrics = (recall, precision, specificity, sensitivity, F1_Score)
    return pd.DataFrame({f.__name__: f(model, test, train) for f in metrics}).T


if __name__ == "__main__":
    # self-check: TP=2, FN=1, TN=1, FP=3
    class Fake:
        feature_names_in_ = ["pred"]

        def predict(self, X):
            return X["pred"].to_numpy()

    df = pd.DataFrame({"pred": [1, 1, 0, 0, 1, 1, 1], TARGET: [1, 1, 1, 0, 0, 0, 0]})
    table = results(Fake(), df, df)
    expected = [2 / 3, 2 / 5, 1 / 4, 2 / 3, 1 / 2]
    assert np.allclose(table["test"], expected) and np.allclose(table["train"], expected)
    print("ok")
