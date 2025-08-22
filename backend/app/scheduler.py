from __future__ import annotations

from apscheduler.schedulers.blocking import BlockingScheduler

from .config import REFRESH_MINUTES


def refresh_job():
    from . import data_fetch, feature_engineer, train
    errors = []
    try:
        data_fetch.run_fetch()
        print("Data fetch completed")
    except Exception as e:
        errors.append(f"fetch failed: {e}")
        print(f"Data fetch failed: {e}")
    try:
        feature_engineer.engineer()
        print("Feature engineering completed")
    except Exception as e:
        errors.append(f"feature engineering failed: {e}")
        print(f"Feature engineering failed: {e}")
    try:
        train.train()
        print("Training completed")
    except Exception as e:
        errors.append(f"training failed: {e}")
        print(f"Training failed: {e}")
    if errors:
        print("Job completed with issues: " + "; ".join(errors))
    else:
        print("Refresh + retrain completed successfully")


if __name__ == "__main__":
    sched = BlockingScheduler()
    sched.add_job(refresh_job, "interval", minutes=REFRESH_MINUTES, next_run_time=None)
    print(f"Scheduler started. Interval: {REFRESH_MINUTES} minutes")
    refresh_job()  # run once on start
    sched.start()


