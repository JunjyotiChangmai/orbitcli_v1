// import React, { useState } from "react";
// import Banner from "./components/Banner.jsx";
// import UserPrompt from "./components/UserPrompt.jsx";
// import { Box, Text } from "ink";
// import { isAuthenticated } from "./utils/keyStorage.js";
// import Auth from "./components/Auth.jsx";

// const App = () => {
//   const [authenticated, setAuthenticated] = useState(isAuthenticated());

//   return (
//     <>
//       <Banner />
//       {!authenticated ? (
//         <Auth onSuccess={() => setAuthenticated(true)} />
//       ) : (
        
//         <UserPrompt />
//       )}
//     </>
//   );
// };

// export default App

import React, { useState } from "react";
import Banner from "./components/Banner.jsx";
import UserPrompt from "./components/UserPrompt.jsx";
import ModelConfigLoader from "./components/ModelConfigLoader.jsx";
import { isAuthenticated } from "./utils/keyStorage.js";
import Auth from "./components/Auth.jsx";

const App = () => {
  const [authenticated, setAuthenticated] = useState(isAuthenticated());
  const [configReady, setConfigReady] = useState(false);

  return (
    <>
      <Banner />

      {!authenticated ? (
        <Auth onSuccess={() => setAuthenticated(true)} />

      ) : !configReady ? (
        <ModelConfigLoader onReady={() => setConfigReady(true)} />

      ) : (
        <UserPrompt />
      )}
    </>
  );
};

export default App;
