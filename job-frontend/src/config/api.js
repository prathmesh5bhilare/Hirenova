import defaults from "./Config.json";

const baseUrl = (process.env.REACT_APP_API_URL || defaults.SERVER_URL).replace(/\/+$/, "");
export default { ...defaults, SERVER_URL: baseUrl + "/" };
