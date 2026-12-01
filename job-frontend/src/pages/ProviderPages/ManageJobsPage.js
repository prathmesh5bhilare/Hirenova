import React, { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "react-router-dom";
import axios from "axios";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import SpinnerComponent from "../../components/UI/SpinnerComponent";
import ManageTab from "../../Job Provider/Components/ManageJobs/ManageTab";
import ReactModal from "../../Job Provider/Components/ManageJobs/ReactModal";
import AddJob from "../../Job Provider/Components/AddJob/AddJob";
import Config from "../../config/api";

export default function ManageJobsPage() {
  const [params, setParams] = useSearchParams();
  const [jobId, setJobId] = useState(null);
  const [action, setAction] = useState(false);
  const [showSpinner, setSpinner] = useState(false);

  const [showAddJobModal, setAddJobModal] = useState(false);
  const [showEditJobModal, setEditJobModal] = useState({
    show: false,
    inititalValues: {},
  });
  const [showDeleteModal, setDeleteModal] = useState(false);
  const editJobHandler = (jobData) => {
    setEditJobModal({ show: true, inititalValues: jobData });
  };

  const token = localStorage.getItem("token");

  useEffect(() => {
    document.title = "My Job Postings | HireNova";
  }, []);

  useEffect(() => {
    if (params.get("new") === "1") {
      setAddJobModal(true);
      setParams({}, { replace: true });
    }
  }, [params, setParams]);
  const deleteModalHandler = (jId) => {
    setJobId(jId);
    setDeleteModal(true);
  };
  const deleteItemHandler = () => {
    setDeleteModal(false);
    setSpinner(true);
    axios
      .delete(`${Config.SERVER_URL + "provider/jobs/" + jobId}`, {
        headers: {
          Authorization: "Bearer " + token,
        },
      })
      .then((result) => {
        setSpinner(false);
        setAction(!action);
        toast.success(result.data.message);
      })
      .catch((err) => {
        // console.log(err);
        setSpinner(false);
        toast.error(err.response?.data?.message || "Could not complete that update. Try again.");
      });
  };
  const addJobHandler = (values) => {
    setSpinner(true);

    axios
      .post(
        `${Config.SERVER_URL + "provider/add-job"}`,
        { ...values },
        {
          headers: {
            Authorization: "Bearer " + token,
          },
        }
      )
      .then((result) => {
        // console.log(result);
        setAction(!action);
        setSpinner(false);
        setAddJobModal(false);
        toast.success(result.data.message);
      })
      .catch((err) => {
        // console.log(err);
        setSpinner(false);
        toast.error(err.response?.data?.message || "Could not complete that update. Try again.");
      });
  };
  const editJobItemHandler = (values) => {
    const j_id = values._id;
    const updatedValues = {
      jobId: values.jobId,
      title: values.title,
      description: values.description,
      category: values.category,
      endDate: values.endDate,
      providerId: values.providerId,
      startDate: values.startDate,
      company: values.company,
      location: values.location,
      packageLpa: values.packageLpa === "" ? undefined : values.packageLpa,
      skills: values.skills,
      industry: values.industry,
      employeeRange: values.employeeRange,
      experienceRange: values.experienceRange,
      employmentType: values.employmentType,
      workMode: values.workMode,
      salaryMinLpa: values.salaryMinLpa === "" ? undefined : values.salaryMinLpa,
      salaryMaxLpa: values.salaryMaxLpa === "" ? undefined : values.salaryMaxLpa,
    };
    setSpinner(true);

    axios
      .put(
        `${Config.SERVER_URL + "provider/edit-job/" + j_id}`,
        updatedValues,
        {
          headers: {
            Authorization: "Bearer " + token,
          },
        }
      )
      .then((result) => {
        // console.log(result);
        setAction(!action);
        setSpinner(false);
        setEditJobModal((prev) => {
          return { show: false, inititalValues: prev.inititalValues };
        });
        toast.success(result.data.message);
      })
      .catch((err) => {
        // console.log(err);
        setSpinner(false);
        toast.error(err.response?.data?.message || "Could not complete that update. Try again.");
      });
  };
  return (
    <>
      <Suspense fallback={<SpinnerComponent />}>
        {/* EDIT MODAL */}
        {showSpinner && <SpinnerComponent />}
        <ReactModal
          show={showAddJobModal}
          onHide={() => {
            setAddJobModal(false);
          }}
        >
          {{
            title: "Add new Job",
            body: <AddJob onAdd={addJobHandler} />,
          }}
        </ReactModal>
        <ReactModal
          show={showEditJobModal.show}
          onHide={() => {
            setEditJobModal((prev) => {
              return { show: false, inititalValues: prev.inititalValues };
            });
          }}
        >
          {{
            title: "Edit the Job",
            body: (
              <AddJob
                jobInfo={showEditJobModal.inititalValues}
                onAdd={editJobItemHandler}
              />
            ),
          }}
        </ReactModal>
      </Suspense>
      {/* DELETE MODAL */}
      <ReactModal
        show={showDeleteModal}
        isDelete={true}
        onOk={deleteItemHandler}
        onHide={() => {
          setDeleteModal(false);
        }}
      >
        {{ title: "Delete Job", body: <h1>Are you sure?</h1> }}
      </ReactModal>

      <ManageTab
        onShowAddUser={setAddJobModal}
        onEditJob={editJobHandler}
        onShowDelete={deleteModalHandler}
        changes={action}
      />
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />
    </>
  );
}
