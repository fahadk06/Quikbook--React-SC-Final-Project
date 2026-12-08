
import React from "react";

function Alert(props) {
  const capitalize = (word) => {
    if (word === "danger") {
      return "Error";
    }

    const lower = word.toLowerCase();

    return lower.charAt(0).toUpperCase() + lower.slice(1);
  };

  return (
    <div className="qb-alert-wrapper">
      {props.alert && (
        <div
          className={`alert alert-${props.alert.type} show`}
          role="alert"
        >
          <strong>
            {capitalize(props.alert.type)}
          </strong>

          <span>{` : ${props.alert.msg}`}</span>
        </div>
      )}
    </div>
  );
}

export default Alert;
