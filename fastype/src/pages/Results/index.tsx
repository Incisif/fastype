import { AppDispatch, RootState } from "../../store/store";
import { useDispatch, useSelector } from "react-redux";

import { fetchSessionStatsThunk } from "../../features/typingStats/statsThunk";
import { calculateDurationInMinutesAndSeconds } from "../../utils/calculateTypingStats";
import { buildResults } from "../../utils/sessionResults";
import { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowTrendUp,
  faArrowTrendDown,
} from "@fortawesome/free-solid-svg-icons";
import Main from "../../layouts/MainContent";
import styled from "styled-components";
import { WpmGauge } from "../../components/WpmGauge";
import hardLevelIcon from "../../assets/hard_icon.webp";
import mediumLevelIcon from "../../assets/medium_icon.webp";
import easyLevelIcon from "../../assets/easy_icon.webp";
import MyChart from "../../components/MultiMetricTimeChart";
import { device } from "../../styles/breakpoints";

interface Difficulty {
  [key: string]: string;
}

interface StyledHistoryLineProps {
  $isEven: boolean;
}

const ResultsContainer = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 0 5rem;
`;

const Title = styled.h1`
  font-size: 2rem;
  color: var(--grey-color);
  margin: 2rem 0;
  text-align: left;
  @media ${device.sm} {
    font-size: 1.5rem;
  }
`;

const AverageSectionsContainer = styled.div`
  display: flex;
  justify-content: space-between;
  width: 100%;
  @media ${device.sm} {
    flex-direction: column;
    align-items: center;
  }
`;
const AverageSection = styled.section`
  position: relative;
  display: flex;
  width: 48%;
  height: 20rem;
  background-color: var(--card-background-color);
  color: var(--grey-color);
  border-radius: 10px;
  box-shadow: var(--shadow-card);
  margin-bottom: 2rem;
  @media ${device.sm} {
    width: 100%;
  }
`;
const SectionSubTitle = styled.h2`
  font-size: 1.2rem;
  align-self: flex-start;
  margin: 1.2rem;
  color: var(--light-grey-color);
`;
const GlobalAverage = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 50%;
  height: 100%;
`;
const Progress = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  height: 100%;
  width: 50%;
  &::before {
    position: absolute;
    content: "";
    width: 1px;
    height: 64%;
    background-color: var(--light-grey-color);
    left: 50%;
    top: 17%;
  }
`;

const AverageSpeed = styled(AverageSection)`
  span {
    font-size: 4rem;
    font-weight: bold;
  }
`;
const GaugeContainer = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 50%;
  height: 100%;
`;
const Caption = styled.p`
  position: absolute;
  font-size: 1rem;
  color: var(--light-grey-color);
  bottom: 0.8rem;
`;
const AverageAccuracy = styled(AverageSection)``;

const StyledDialProgress = styled.div`
  display: flex;
  position: absolute;
  height: 100%;
  align-items: center;
  align-self: center;
  font-size: 3.5rem;
`;

const StyledPositiveDialProgress = styled(StyledDialProgress)`
  color: var(--light-green-color);
`;
const StyledNegativeDialProgress = styled(StyledDialProgress)`
  color: var(--negative-progress-color);
`;
const SessionsHistory = styled.div`
  display: flex;
  flex-direction: column;
  background-color: var(--card-background-color);
  border-radius: 10px;
  padding: 2rem;
  box-shadow: var(--shadow-card);
  width: 60%;
  height: 50rem;
  overflow-y: scroll;

  &::-webkit-scrollbar {
    width: 8px;
  }

  /* Rendre le fond de la piste transparent */
  &::-webkit-scrollbar-track {
    background: transparent;
    box-shadow: inset 1px 0 0 0 var(--scrollbar-track-color);
  }

  /* Styles pour le pouce de la barre de défilement */
  &::-webkit-scrollbar-thumb {
    background: var(--scrollbar-thumb-color);
    border-radius: 10px;
    /* Ajouter un décalage intérieur pour le pouce */
    border: 2px solid transparent;
    background-clip: padding-box;
  }

  &::-webkit-scrollbar-thumb:hover {
    background: var(--scrollbar-thumb-hover-color);
  }

  /* Styles pour Firefox */
  scrollbar-width: thin;
  scrollbar-color: var(--scrollbar-thumb-color) transparent;

  @media ${device.lg} {
    width: 100%;
    margin-bottom: 2rem;
  }
  @media ${device.md} {
    padding: 1rem;
  }
`;
const HistorySectionSubTitle = styled(SectionSubTitle)`
  margin: 1.2rem 1.2rem 1.2rem 0;
`;
const GroupedSessions = styled.div`
  margin-bottom: 2rem;
  color: var(--light-grey-color);
  @media ${device.md} {
    font-size: 0.8rem;
    margin-bottom: 1rem;
  }
`;
const StyledDate = styled.h3`
  font-size: 1.2rem;
  margin: 1rem 1rem 1rem 0;
  color: var(--grey-color);
  @media ${device.md} {
    font-size: 1rem;
  }
`;
const HistoryLine = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem;
  border-top: 1px solid var(--history-border-color);
`;
const StyledHistoryLine = styled(HistoryLine)<StyledHistoryLineProps>`
  background-color: ${(props) =>
    props.$isEven ? "var(--history-line-color)" : "none"};
`;

const DifficultyIcon = styled.img`
  width: 40px;
  height: 40px;
  align-self: center;
`;

const Container = styled.div`
  display: flex;
  align-items: center;
  width: 100%;
  margin-bottom: 4rem;
  justify-content: space-between;
  @media ${device.lg} {
    flex-direction: column;
    align-items: center;
  }
`;
const ProgressGraphicsContainer = styled.div`
  position: relative;
  display: flex;
  flex-direction: column;
  width: 36%;
  height: 50rem;
  background-color: var(--card-background-color);
  border-radius: 10px;
  padding: 2rem;
  box-shadow: var(--shadow-card);
  @media ${device.lg} {
    width: 100%;
    height: 100%;
  }
`;
const GraphicsWrapper = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: space-evenly;
  width: 100%;
  height: 100%;
`;
const Legend = styled.div`
  position: absolute;
  right: 2rem;
  top: 3.2rem;
  display: flex;
  flex-direction: column;
  justify-content: left;
  margin-bottom: 2rem;
  color: var(--light-grey-color);
`;
const LegendCircle = styled.div`
  width: 1rem;
  height: 1rem;
  border-radius: 50%;
  margin-right: 0.5rem;
`;
const AccuracyLegendCircle = styled(LegendCircle)`
  background-color: var(--chart-accuracy-color);
`;
const SpeedLegendCircle = styled(LegendCircle)`
  background-color: var(--chart-speed-color);
`;
const AccuracyLegendWrapper = styled.div`
  display: flex;
  align-items: center;
  margin-bottom: 1rem;
`;

const StatusMessage = styled.p`
  margin: 2rem 0;
  font-size: 1.2rem;
`;

const difficultyIcons: Difficulty = {
  easy: easyLevelIcon,
  medium: mediumLevelIcon,
  hard: hardLevelIcon,
};

const DialProgress = ({ value }: { value: number }) => {
  if (value < 0) {
    return (
      <StyledNegativeDialProgress>
        {value}
        <FontAwesomeIcon icon={faArrowTrendDown} />
      </StyledNegativeDialProgress>
    );
  }
  return (
    <StyledPositiveDialProgress>
      {value > 0 ? `+${value}` : value}
      {value > 0 && <FontAwesomeIcon icon={faArrowTrendUp} />}
    </StyledPositiveDialProgress>
  );
};

const Results: React.FC = () => {
  const [results, setResults] = useState(() => buildResults([]));
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading"
  );

  const uid = useSelector((state: RootState) => state.login.user?.uid);
  const dispatch: AppDispatch = useDispatch();

  useEffect(() => {
    if (!uid) return;
    let isCurrent = true;

    const fetchStats = async () => {
      setStatus("loading");
      const action = await dispatch(fetchSessionStatsThunk(uid));
      if (!isCurrent) return;
      if (fetchSessionStatsThunk.fulfilled.match(action)) {
        setResults(buildResults(action.payload));
        setStatus("ready");
      } else {
        setStatus("failed");
      }
    };
    fetchStats();

    return () => {
      isCurrent = false;
    };
  }, [uid, dispatch]);

  const { average, progress, groupedSessions, weeklyData, monthlyData } =
    results;
  const hasSessions = Object.keys(groupedSessions).length > 0;

  // Afficher les sessions groupées
  const renderSessions = () => {
    return Object.entries(groupedSessions).map(([date, sessions]) => (
      <GroupedSessions key={date}>
        <StyledDate>
          {new Date(`${date}T00:00`).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </StyledDate>
        {sessions.map((session, index) => (
          <StyledHistoryLine key={index} $isEven={index % 2 === 0}>
            <div>
              {new Date(session.date).toLocaleTimeString("fr-FR", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
            <div> {session.textTitle}</div>
            <div>Précision: {session.accuracy}%</div>
            <div>MPM: {session.wpm}</div>
            <div>
              Durée:{" "}
              {calculateDurationInMinutesAndSeconds(
                0,
                session.timeInSecond * 1000
              )}
            </div>

            <DifficultyIcon
              src={difficultyIcons[session.level]}
              alt={session.level}
            />
          </StyledHistoryLine>
        ))}
      </GroupedSessions>
    ));
  };
  return (
    <Main>
      <ResultsContainer>
        <Title>Mes statistiques</Title>
        <AverageSectionsContainer>
          <AverageSpeed>
            <GlobalAverage>
              <SectionSubTitle>Vitesse </SectionSubTitle>
              <GaugeContainer>
                <WpmGauge num={average.wpm} value="mpm"></WpmGauge>
              </GaugeContainer>
              <Caption>Moyenne générale</Caption>
            </GlobalAverage>
            <Progress>
              <SectionSubTitle>Progression </SectionSubTitle>
              <DialProgress value={progress.wpm} />

              <Caption>7 derniers jours</Caption>
            </Progress>
          </AverageSpeed>
          <AverageAccuracy>
            <GlobalAverage>
              <SectionSubTitle>Précision</SectionSubTitle>
              <GaugeContainer>
                <WpmGauge num={average.accuracy} value="%"></WpmGauge>
              </GaugeContainer>
              <Caption>Moyenne générale</Caption>
            </GlobalAverage>
            <Progress>
              <SectionSubTitle>Progression </SectionSubTitle>
              <DialProgress value={progress.accuracy} />

              <Caption>7 derniers jours</Caption>
            </Progress>
          </AverageAccuracy>
        </AverageSectionsContainer>
        <Container>
          <SessionsHistory>
            <HistorySectionSubTitle>
              Derniers entraînements
            </HistorySectionSubTitle>
            {status === "loading" && (
              <StatusMessage role="status">Chargement...</StatusMessage>
            )}
            {status === "failed" && (
              <StatusMessage role="alert">
                Impossible de charger tes résultats. Réessaie plus tard.
              </StatusMessage>
            )}
            {status === "ready" && !hasSessions && (
              <StatusMessage>
                Aucun entraînement pour l'instant. Lance-toi !
              </StatusMessage>
            )}
            {renderSessions()}
          </SessionsHistory>
          <ProgressGraphicsContainer>
            <Legend>
              <AccuracyLegendWrapper>
                <AccuracyLegendCircle />
                <div>Précision</div>
              </AccuracyLegendWrapper>
              <AccuracyLegendWrapper>
                <SpeedLegendCircle />
                <div>Vitesse</div>
              </AccuracyLegendWrapper>
            </Legend>
            <SectionSubTitle>Progression</SectionSubTitle>
            <GraphicsWrapper>
              <MyChart interval="week" data={weeklyData} />

              <MyChart interval="month" data={monthlyData} />
            </GraphicsWrapper>
          </ProgressGraphicsContainer>
        </Container>
      </ResultsContainer>
    </Main>
  );
};

export default Results;
