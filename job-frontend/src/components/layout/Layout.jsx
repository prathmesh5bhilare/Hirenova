import React from "react";
import classes from "./Layout.module.css";
import Navigation from "../navigation/Navigation";

const Layout = (props) => {
  return (
    <div className={classes.content}>
      <Navigation />
      <div>{props.children}</div>
    </div>
  );
};

export default Layout;
