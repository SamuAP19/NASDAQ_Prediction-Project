# NASDAQ_Prediction-Project
Machine learning project on NASDAQ stock data for our ML course.

## Objective

Predict whether the Nasdaq-100 (^NDX) goes up or down during the New York session of day t
(from the open at 9:30 to the close at 16:00 ET), using only information we have before 9:00 ET.

So it is a classification problem: UP (1) or DOWN (0).
Later we also tried to predict the size of the move (how much it moves, not the direction).

## Data

Mainly from Yahoo Finance and Kaggle. We built two datasets:

- big: 1975 days (2018-2025). Nasdaq stocks, VIX, VXN, rates, dollar, oil, gold, Nikkei and Hang Seng.
  This is the one we use for the final models.
- nq: 722 days (2023-2025). Same idea, plus overnight features from the NQ futures (1 minute data from Kaggle).
  It has fewer days, so we only kept it as a reference (notebooks starting with --).

Everything is lagged so the model never sees information from the future.
Train is the first 80% of the days and test the last 20%, we never shuffle the dates.

## Notebooks (big dataset, in order)

1. 01_features_big : download the data and build the features
2. 02_eda_big : data exploration on train only
3. 02_split_big : train / test split, saves the files used by selection and models
4. 03_pca_big : PCA on the stock returns
5. 04_selection : feature selection with Lasso (L1 logistic regression)
6. 05_models_pcr_pls_big : PCR and PLS, for the direction and for the size of the move
7. 06_models_big : final classification models

The data folder is not in the repo. Install with `uv sync`, create an empty `data` folder and run
01_features_big, 02_split_big and 04_selection before 06_models_big.
The data is downloaded again, so the numbers can change a bit.

## What we found in the EDA

- The market goes up about 54% of the days, but it changes a lot from one year to another (47% to 59%).
- No feature really separates up days from down days, the biggest correlation with the return is 0.12.
- The size of the move is a different story: vix and vxn have a Spearman correlation of 0.39 and 0.40
  with |ret_ny|. Calm days and volatile days come in groups.

## Results

Models trained on the features from the selection, scored on the test set:

| | LogisticRegressionCV | Gradient Boosting | Random Forest | SGD |
|---|---|---|---|---|
| accuracy | 0.562 | 0.552 | 0.560 | 0.565 |
| precision | 0.565 | 0.584 | 0.562 | 0.578 |
| recall | 0.950 | 0.692 | 0.968 | 0.824 |
| f1_score | 0.708 | 0.634 | 0.711 | 0.679 |
| roc_auc | 0.583 | 0.540 | 0.561 | 0.586 |
| pr_auc | 0.646 | 0.607 | 0.630 | 0.622 |

Pretty mid results. Always saying "up" already gets 0.56 accuracy on test, so no model really beats it.
The logistic regression and the random forest have a recall above 0.95 because they say "up" almost every day.
SGD with log_loss is also a logistic regression, just fitted in another way, that's why their AUC is almost the same.

PCR (PCA on the stocks + logistic regression) and PLS give the same: CV AUC between 0.49 and 0.53,
and on test the best PCR gets an AUC of 0.53.

Size of the move (log of |ret_ny|), cross validation on train:

| model | CV Spearman |
|---|---|
| baseline: only vix, vxn, ndx_vol_20d | 0.30 |
| PCR | 0.23 - 0.26 |
| PLS | 0.15 - 0.28 |

The R² is negative because of the Covid fold (VIX went up to 83, the model had never seen that).
The volatility features order calm and volatile days quite well, and adding the stocks doesn't help.
This part is not evaluated on test yet.

## Conclusion

The direction of the NY session can't really be predicted with this data, all the models are close to random.
The size of the move is more predictable, mostly from the volatility indexes.

## Demo interface

The Demo interface folder has a small web page with some of the plots (open index.html).
