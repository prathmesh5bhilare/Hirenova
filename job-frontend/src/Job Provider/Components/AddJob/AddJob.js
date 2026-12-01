import React from "react";
import { Formik } from "formik";
import { Form } from "react-bootstrap";
import { Button } from "react-bootstrap";
import classes from "./AddJob.module.css";

import { TextField, SelectInput } from "./FormTypes";
import * as Yup from "yup";
export default function AddJob(props) {
  let initialValues = {
    title: "", company: "", location: "", packageLpa: "",
    description: "",
    startDate: "",
    endDate: "",
    category: "",
  };

  if (props.jobInfo) {
    initialValues = {
      company: props.jobInfo.company || "", location: props.jobInfo.location || "", packageLpa: props.jobInfo.packageLpa ?? "",
      title: props.jobInfo.title,
      description: props.jobInfo.description,
      startDate: props.jobInfo.startDate,
      endDate: props.jobInfo.endDate,
      category: props.jobInfo.category,
    };
  }

  for (const name of ["industry","employeeRange","experienceRange","employmentType","workMode","salaryMinLpa","salaryMaxLpa"]) {
    initialValues[name] = props.jobInfo?.[name] ?? "";
  }
  initialValues.skills = (props.jobInfo?.skills || []).join(", ");
  const formSubmitHandler = (values, setSubmitting) => {
    props.onAdd(values);
  };

  // VALIDATION
  const validate = Yup.object({
    packageLpa: Yup.number().min(0, "Enter a positive package").nullable(),
    title: Yup.string().max(80, "Must be 80 characters or less").required("Required"),
    description: Yup.string()
      .max(2000, "Must be 2000 characters or less")
      .required("Required"),
    startDate: Yup.date().required("Required"),
    endDate: Yup.date().required("Required"),
    category: Yup.string().required("Required"),
  });

  return (
    <>
      <Formik
        initialValues={initialValues}
        validationSchema={validate}
        onSubmit={(values, { setSubmitting }) => {
          const editedValues = { ...props.jobInfo, ...values };
          // setTimeout(() => {
          //   alert(JSON.stringify(editedValues, null, 2));
          //   setSubmitting(false);
          // props.onAdd();
          // history.push("/dashboard");
          // }, 400);
          editedValues.skills = values.skills.split(",").map(skill => skill.trim()).filter(Boolean);
          formSubmitHandler(editedValues, setSubmitting);
        }}
      >
        {(formik) => (
          // console.log(formik);
          <Form onSubmit={formik.handleSubmit}>
            <div>
              <TextField label="Company" name="company" type="text" />
              <TextField label="Location" name="location" type="text" />
              <TextField label="Annual package (₹ lakh)" name="packageLpa" type="number" min="0" step="0.1" />
              <TextField label="Skills (comma separated)" name="skills" type="text" />
              <TextField label="Industry" name="industry" type="text" />
              <TextField label="Company size (employees)" name="employeeRange" type="text" />
              <TextField label="Experience range (e.g. 3–6 years)" name="experienceRange" type="text" />
              <TextField label="Employment type" name="employmentType" type="text" />
              <TextField label="Work mode" name="workMode" type="text" />
              <TextField label="Minimum salary (LPA)" name="salaryMinLpa" type="number" min="0" step="0.1" />
              <TextField label="Maximum salary (LPA)" name="salaryMaxLpa" type="number" min="0" step="0.1" />
              <TextField label="Title" name="title" type="text" />
              <TextField
                label="Description "
                name="description"
                type="text-area"
              />
              <SelectInput label="Category " name="category">
                <option value="">Select</option>
                <option value="Software Development">
                  Software Development
                </option>
                <option value="HR Department">HR Department</option>
                <option value="Techincal and Hardware">
                  Techincal and Hardware
                </option>
                <option value="Front Desk">Front Desk</option>
              </SelectInput>
              <TextField label="Start date " name="startDate" type="date" />
              <TextField label="  End date " name="endDate" type="date" />
            </div>

            {!props.jobInfo ? (
              <Button
                className={classes.submitBtn}
                type="submit"
                // onClick={props.onAdd}
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItem: "center",
                }}
              >
                Add Job
              </Button>
            ) : (
              <>
                <div
                  style={{ display: "flex", justifyContent: "space-between" }}
                >
                  <Button className={classes.submitBtn} type="submit">
                    Edit Job
                  </Button>
                </div>
              </>
            )}
          </Form>
        )}
      </Formik>
    </>
  );
}

