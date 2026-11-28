import { useState } from "react";
import axios from "axios";

import classes from "./ApplicantItem.module.css";
import Config from "../../../config/api";

const ApplicantItem = ({ setAction, ...props }) => {
  const applicantItemId = props.applicantItem._id;
  const token = props.token;
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");

  async function updateStatus(action) {
    setUpdating(true);
    setError("");
    try {
      await axios.patch(Config.SERVER_URL + "provider/applicants/" + action + "/" + applicantItemId, {}, {
        headers: { Authorization: "Bearer " + token },
      });
      setAction((previous) => !previous);
    } catch (err) {
      setError(err.response?.data?.message || "Could not update the applicant. Try again.");
    } finally {
      setUpdating(false);
    }
  }

  const viewResumeHandler = () => {
    axios
      .get(
        `${
          Config.SERVER_URL +
          "provider/applicants/view-resume/" +
          applicantItemId
        }`,
        {
          headers: {
            Authorization: "Bearer " + token,
          },
          responseType: "blob",
        }
      )
      .then((res) => {
        const file = new Blob([res.data], { type: "application/pdf" });
        const fileUrl = URL.createObjectURL(file);
        window.open(fileUrl);
      })
      .catch((err) => {
        console.log(err);
      });
  };

  return (
    <tr className={classes.row}>
      <td>{props.applicantItem.userId.name}</td>
      <td>
        <button className={classes.button} onClick={viewResumeHandler}>
          View Resume
        </button>
      </td>

      <td className={classes.actions}>
        {error && <p role="alert">{error}</p>}
        <button
          className={`${classes.shortlistCandidate} ${classes.button}`}
          onClick={() => updateStatus("shortlist")}
          disabled={updating || props.applicantItem.status === "Shortlisted"}
        >
          <span>
            <i className="bi bi-person-check-fill"></i>
          </span>
          <span>Shortlist</span>
        </button>

        <button
          className={`${classes.rejectCandidate} ${classes.button}`}
          onClick={() => updateStatus("reject")}
          disabled={updating}
        >
          <span>
            <i className="bi bi-person-x-fill"></i>
          </span>
          <span>Reject</span>
        </button>
      </td>
    </tr>
  );
};

export default ApplicantItem;
