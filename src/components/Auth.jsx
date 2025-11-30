// components/Auth.jsx
import React, { useEffect } from "react";
import { Text, Box } from "ink";
import loginFlow from "../utils/loginflow.js"; // we'll move your existing logic here
import { isAuthenticated } from "../utils/keyStorage.js";

const Auth = ({ onSuccess }) => {
  useEffect(() => {
    const runAuth = async () => {
      const success = await loginFlow();
      if (success && isAuthenticated()) {
        onSuccess();
      }
    };
    runAuth();
  }, []);

  return (
    <Box flexDirection="column" marginTop={1}>
      <Text color="cyan">OrbitCLI requires authentication to continue {"-->"}</Text>
    </Box>
  );
};

export default Auth;
