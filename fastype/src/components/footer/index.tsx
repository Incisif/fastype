import { reopenConsent } from "../../features/consent/consent";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { faGithub, faLinkedin, faTwitter } from '@fortawesome/free-brands-svg-icons';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { device } from "../../styles/breakpoints";


const FooterContent = styled.div`
  --font-family: var(--font-parcours);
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
  gap: 10px;
  display: flex;
  flex-direction: column;
  width: max-content;
  margin-right: 10rem;
  @media ${device.sm} {
    margin-right: 3rem;
  }
`;
const FooterLinks = styled(Link)`
  font-family: var(--font-family);
  color: var(--white-color);
  cursor: pointer;
`;
const ExternalLink = styled.a`
  font-family: var(--font-family);
  color: var(--white-color);
`;
const FooterButton = styled.button`
  font-family: var(--font-family);
  font-size: inherit;
  color: var(--white-color);
  text-align: left;
  padding: 0;
`;
const IconWrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;
`;
const Icon = styled(FontAwesomeIcon)`
  color: var(--white-color);
  font-size: 1rem;
  margin-right: 20px;
  cursor: pointer;
`;
const Title = styled.h2`
  font-family: var(--font-family);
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
          <ExternalLink href="https://portfolio.desem.dev/">
            Portfolio
          </ExternalLink>
          <FooterButton type="button" onClick={reopenConsent}>
            Mesure des visites
          </FooterButton>
        </LinksWrapper>
        <IconWrapper>
          <Title>Suivez-moi en ligne</Title>
          <ExternalLink href="https://github.com/Incisif/fastype">
            <Icon icon={faGithub} />
            Github
          </ExternalLink>
          <ExternalLink href="https://www.linkedin.com/in/emmanuel-desmortreux-1223a5257/">
            <Icon icon={faLinkedin} />
            Linkedin
          </ExternalLink>
          <ExternalLink href="https://twitter.com/_Emdodj">
            <Icon icon={faTwitter} />
            Twitter
          </ExternalLink>
        </IconWrapper>
      </ContentWrapper>
    </FooterContent>
  );
};
export default Footer;
