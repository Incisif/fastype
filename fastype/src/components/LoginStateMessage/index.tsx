import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../../store/store";
import { clearMessage } from "../../features/user/userSlice"; // Importez votre action de nettoyage
import styled from "styled-components";

const MessageContainer = styled.div<{ $isError: boolean }>`
  position: fixed; 
  right: 1rem;
  top: 1rem;
  color: ${(props) => (props.$isError ? "var(--error-message-color)" : "var(--success-message-color)")};
  background-color: var(--surface-color);
  border-radius: 5px;
  padding: 1rem;
  border: 1px solid;
  z-index: 100;
`;

const LoginStateMessage = () => {
  const dispatch = useDispatch();
  const loginState = useSelector((state: RootState) => state.login.message);
  const isError = useSelector((state: RootState) => !!state.login.isError);

  useEffect(() => {
    if (loginState) {
      const timer = setTimeout(() => {
        dispatch(clearMessage());
      }, isError ? 5000 : 2000);

      return () => clearTimeout(timer);
    }
  }, [loginState, isError, dispatch]);
  return loginState ? (
    <MessageContainer $isError={isError} role={isError ? "alert" : "status"}>
      {loginState}
    </MessageContainer>
  ) : null;
};

export default LoginStateMessage;
