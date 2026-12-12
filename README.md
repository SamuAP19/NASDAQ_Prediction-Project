# NASDAQ_Prediction-Project
Machine learning project on NASDAQ stock data for our ML course.

The Objective of our trained model : Precit wethert the NASDAQ Stock goes up or down at the end of the day 

meaning we will be building a classification model with either UP/DOWN

Data procuration mainly from yahoo finance & kaggle data bases,
Data sorting , data exploration, and cleaning
Followed by pca , and feature selection based on the influence they have on nasdaq 

Then we trained models :

LogisticRegressionCV
GradientBoostingclassifier
RandomForestClassifier
SGDClassifier

and got pretty mid results : our best model is the CV Logistic Regression with these scores :


            **LogisticRegressionCV** , Gradient boosting Classifier, Random Forest Classifier , SDG Classifier
accuracy	0.562	0.4861	0.5316	0.5646
precision	0.5645	0.5391	0.5692	0.5793
recall	0.9502	0.5611	0.6697	0.81
f1_score	0.7083	0.5499	0.6154	0.6755
roc_auc	0.5829	0.4904	0.5335	0.5989
pr_auc	0.6461	0.5561	0.6091	0.6419


