import React, { useEffect } from 'react';
import { initFirebase } from './firebaseConfig';  
import Router from "./router";
import ErrorScreen from "./components/ErrorScreen";


const App: React.FunctionComponent = () => {
  useEffect(() => {
    initFirebase();
  }, []);

  return (
    <ErrorScreen>
      <Router />
    </ErrorScreen>
  );
};

export default App;
