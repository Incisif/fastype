import { useState } from "react";
import { useSelector } from "react-redux";
import { Link, NavLink } from "react-router-dom";
import styled from "styled-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCaretDown, faUser } from "@fortawesome/free-solid-svg-icons";
import { totalStars, useProgress } from "../../features/parcours/progress";
import { RootState } from "../../store/store";
import { device } from "../../styles/breakpoints";
import "../../styles/parcours.css";
import DropDown from "../Dropdown";
import LoginModal from "../LoginModal";
import { Star } from "../parcours/Stars";

const Account = styled.div`
  position: relative;
  display: flex;
  justify-content: flex-end;
`;

const AccountButton = styled.button`
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 16px;
  border-radius: 10px;
  background-color: var(--ink);
  color: var(--white);
  font-weight: 750;
  white-space: nowrap;

  .short {
    display: none;
  }
  @media ${device.sm} {
    min-width: 44px;
    justify-content: center;
    padding: 0 10px;

    .short {
      display: block;
    }
    /* Le texte reste lu par les lecteurs d'écran. */
    .label {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip-path: inset(50%);
    }
  }
`;

// La fenêtre de connexion prend la police du reste du site.
const ModalFont = styled.div`
  --font-family: var(--font-parcours);
  font-family: var(--font-family);
`;

const Avatar = styled.img`
  width: 1.5rem;
  height: 1.5rem;
  border-radius: 50%;
`;

const Header: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const user = useSelector((state: RootState) => state.login.user);
  const stars = totalStars(useProgress());

  const toggleModal = () => setIsModalOpen(!isModalOpen);
  const toggleDropdown = () => setIsDropdownOpen(!isDropdownOpen);

  return (
    <>
      <header className="fp top">
        <div className="wrap">
          <Link to="/" className="logo" aria-label="Fastype, accueil">
            Fastype
            <i />
          </Link>
          <nav aria-label="Navigation principale">
            <NavLink to="/" end className="home">
              Accueil
            </NavLink>
            <NavLink to="/parcours">Parcours</NavLink>
            <NavLink to="/progres">Progrès</NavLink>
          </nav>
          <span className="total">
            <Star on />
            <span>
              {stars}
              <span className="sr"> étoiles gagnées</span>
            </span>
          </span>
          <Account>
            {user ? (
              <AccountButton type="button" onClick={toggleDropdown} aria-expanded={isDropdownOpen}>
                <FontAwesomeIcon icon={faCaretDown} />
                <span className="label">{user.firstName}</span>
                {user.profilePictureUrl && <Avatar src={user.profilePictureUrl} alt="" />}
              </AccountButton>
            ) : (
              <AccountButton type="button" onClick={toggleModal}>
                <FontAwesomeIcon icon={faUser} className="short" />
                <span className="label">Se connecter</span>
              </AccountButton>
            )}
            {isDropdownOpen && <DropDown isOpen={isDropdownOpen} toggleDropdown={toggleDropdown} />}
          </Account>
        </div>
      </header>
      {isModalOpen && (
        <ModalFont>
          <LoginModal onClose={toggleModal} initialMode="login" />
        </ModalFont>
      )}
    </>
  );
};

export default Header;
