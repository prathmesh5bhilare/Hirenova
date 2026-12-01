import "react-toastify/dist/ReactToastify.css";
import "./notification-icon.css";
import React from "react";
import ReactDOM from "react-dom";
import { BrowserRouter } from "react-router-dom";
import "./index.css";
import "./hirenova.css";
import App from "./App";
import "./page-background.css";
import "./brand-theme.css";
import { createStore } from "redux";
import { Provider } from "react-redux";
import rootReducer from "./login/Reducers/rootReducer";
import "./site-background.css";

const store = createStore(rootReducer);

ReactDOM.render(
  <BrowserRouter>
    <Provider store={store}>
      <App />
    </Provider>
  </BrowserRouter>,
  document.getElementById("root")
);

