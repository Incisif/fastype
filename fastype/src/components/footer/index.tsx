import styled from "styled-components";
import { Link } from "react-router-dom";
import { faGithub, faLinkedin, faXTwitter } from '@fortawesome/free-brands-svg-icons';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { device } from "../../styles/breakpoints";


const FooterContent = styled.footer`
  width: 100%;
  height: 12.5rem;
  display: flex;
  align-items: center;
  background-color: var(--footer-background-color);
`;
const ContentWrapper = styled.div`
max-width: 1228px;
  margin: 0 auto;
  display: flex;
  
  @media ${device.sm} {
    justify-content: center;
    align-items: center;
  }
  
`;
const LinksWrapper = styled.div`
  gap: 2px;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  width: max-content;
  margin-right: 10rem;
  @media ${device.sm} {
    margin-right: 3rem;
  }
`;
const FooterLinks = styled(Link)`
  padding: 5px 0;
  color: var(--white-color);
`;
const ExternalLink = styled.a`
  padding: 5px 0;
  color: var(--white-color);
`;
const IconWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 2px;
`;
const Icon = styled(FontAwesomeIcon)`
  color: var(--white-color);
  font-size: 1rem;
  margin-right: 20px;
  cursor: pointer;
`;
const Title = styled.h2`
  color: var(--white-color);
  font-size: 1.2rem;
  font-weight: 500;
  margin-bottom: 10px;
`;
const Footer: React.FC = () => {
  return (
    <FooterContent>
      <ContentWrapper>
        <LinksWrapper>
          <Title>À propos</Title>
          <FooterLinks to="/about">À propos de Fastype</FooterLinks>
          <FooterLinks to="/contact">Me contacter</FooterLinks>
          <FooterLinks to="/confidentialite">Données personnelles</FooterLinks>
          <ExternalLink href="https://portfolio.desem.dev/">
            Portfolio
          </ExternalLink>
        </LinksWrapper>
        <IconWrapper>
          <Title>Suis-moi en ligne</Title>
          <ExternalLink href="https://github.com/Incisif/fastype">
            <Icon icon={faGithub} />
            GitHub
          </ExternalLink>
          <ExternalLink href="https://www.linkedin.com/in/emmanuel-desmortreux-1223a5257/">
            <Icon icon={faLinkedin} />
            LinkedIn
          </ExternalLink>
          <ExternalLink href="https://x.com/_Emdodj">
            <Icon icon={faXTwitter} />
            X
          </ExternalLink>
        </IconWrapper>
      </ContentWrapper>
    </FooterContent>
  );
};
export default Footer;
