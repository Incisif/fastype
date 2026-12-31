import React from 'react';
import Router from "./router";
import ErrorScreen from "./components/ErrorScreen";


const App: React.FunctionComponent = () => {
  return (
    <ErrorScreen>
      <Router />
    </ErrorScreen>
  );
};

export default App;
