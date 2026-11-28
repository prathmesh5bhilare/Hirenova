import React, { useEffect } from "react";
import AppliedJobsList from "../../JobSeeker/AppliedJobsList";
import Config from "../../config/api";

const JobSeekerPage = () => {
  useEffect(() => {
    document.title = Config.TITLE.APPLIED_JOBS;
  }, []);
  return (
    <React.Fragment>
      <AppliedJobsList />
    </React.Fragment>
  );
};

export default JobSeekerPage;
