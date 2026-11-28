import React from "react";
import API from "../services/api";

function Register() {

  const registerUser = async () => {
    try {
      const response = await API.post("/users/register", {
        name: "Karan",
        email: "karan@gmail.com",
        password: "1234",
        role: "PATIENT"
      });

      console.log(response.data);
      alert("User Registered Successfully");

    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div>
      <h2>User Registration</h2>

      <button onClick={registerUser}>
        Register User
      </button>

    </div>
  );
}

export default Register;