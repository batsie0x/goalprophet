import express from 'express';
import cors from 'cors';

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const mockGames = [
    {
        id: 1,
        homeTeam: 'Manchester City',
        awayTeam: 'Liverpool',
        league: 'PL',
        time: '2026-03-15 15:00',
        stats: {
            homeForm: [1, 3, 3, 1, 3],
            awayForm: [3, 1, 3, 0, 3],
            homeGoalsFor: 2.8,
            homeGoalsAgainst: 0.9,
            awayGoalsFor: 2.1,
            awayGoalsAgainst: 1.2
        },
        prediction: { home: 52, draw: 25, away: 23 },
        confidence: 78
    },
    {
        id: 2,
        homeTeam: 'Real Madrid',
        awayTeam: 'Barcelona',
        league: 'La Liga',
        time: '2026-03-16 20:00',
        stats: {
            homeForm: [3, 1, 3, 3, 0],
            awayForm: [1, 3, 1, 3, 1],
            homeGoalsFor: 2.5,
            homeGoalsAgainst: 0.8,
            awayGoalsFor: 1.9,
            awayGoalsAgainst: 1.4
        },
        prediction: { home: 48, draw: 28, away: 24 },
        confidence: 82
    },
    {
        id: 3,
        homeTeam: 'Bayern Munich',
        awayTeam: 'Borussia Dortmund',
        league: 'Bundesliga',
        time: '2026-03-14 18:30',
        stats: {
            homeForm: [3, 3, 3, 1, 3],
            awayForm: [0, 1, 3, 1, 1],
            homeGoalsFor: 3.2,
            homeGoalsAgainst: 0.6,
            awayGoalsFor: 1.8,
            awayGoalsAgainst: 2.1
        },
        prediction: { home: 65, draw: 20, away: 15 },
        confidence: 85
    },
    {
        id: 4,
        homeTeam: 'AC Milan',
        awayTeam: 'Inter Milan',
        league: 'Serie A',
        time: '2026-03-15 19:45',
        stats: {
            homeForm: [1, 3, 0, 1, 3],
            awayForm: [3, 3, 1, 3, 0],
            homeGoalsFor: 1.9,
            homeGoalsAgainst: 1.1,
            awayGoalsFor: 2.3,
            awayGoalsAgainst: 0.9
        },
        prediction: { home: 42, draw: 32, away: 26 },
        confidence: 76
    },
    {
        id: 5,
        homeTeam: 'PSG',
        awayTeam: 'Marseille',
        league: 'Ligue 1',
        time: '2026-03-14 20:00',
        stats: {
            homeForm: [3, 3, 3, 3, 1],
            awayForm: [0, 1, 0, 1, 0],
            homeGoalsFor: 3.1,
            homeGoalsAgainst: 0.5,
            awayGoalsFor: 1.2,
            awayGoalsAgainst: 2.4
        },
        prediction: { home: 71, draw: 18, away: 11 },
        confidence: 88
    },
    {
        id: 6,
        homeTeam: 'Arsenal',
        awayTeam: 'Chelsea',
        league: 'PL',
        time: '2026-03-16 17:30',
        stats: {
            homeForm: [1, 3, 1, 3, 0],
            awayForm: [0, 1, 3, 0, 3],
            homeGoalsFor: 2.2,
            homeGoalsAgainst: 1.0,
            awayGoalsFor: 1.8,
            awayGoalsAgainst: 1.3
        },
        prediction: { home: 45, draw: 30, away: 25 },
        confidence: 74
    }
];

app.get('/api/predictions', (req, res) => {
    res.json({
        success: true,
        data: mockGames,
        timestamp: new Date().toISOString()
    });
});

app.get('/api/predictions/:id', (req, res) => {
    const game = mockGames.find(g => g.id === parseInt(req.params.id));
    
    if (!game) {
        return res.status(404).json({
            success: false,
            error: 'Game not found'
        });
    }

    const analysis = {
        ...game,
        analysis: {
            homeStrength: calculateTeamStrength(game.stats.homeForm),
            awayStrength: calculateTeamStrength(game.stats.awayForm),
            homeAdvantage: 1.05,
            predictedGoals: {
                home: game.stats.homeGoalsFor * 1.1,
                away: game.stats.awayGoalsFor * 0.95
            },
            keyFactors: generateKeyFactors(game)
        }
    };

    res.json({
        success: true,
        data: analysis,
        timestamp: new Date().toISOString()
    });
});

app.post('/api/predictions/calculate', (req, res) => {
    const { homeTeam, awayTeam, league } = req.body;

    if (!homeTeam || !awayTeam) {
        return res.status(400).json({
            success: false,
            error: 'Missing required fields'
        });
    }

    const randomConfidence = 70 + Math.random() * 20;
    const homeProb = 30 + Math.random() * 40;
    const awayProb = 20 + Math.random() * 30;
    const drawProb = 100 - homeProb - awayProb;

    res.json({
        success: true,
        data: {
            homeTeam,
            awayTeam,
            prediction: {
                home: Math.round(homeProb),
                draw: Math.round(drawProb),
                away: Math.round(awayProb)
            },
            confidence: Math.round(randomConfidence),
            calculatedAt: new Date().toISOString()
        }
    });
});

function calculateTeamStrength(form) {
    const weights = { 3: 1, 1: 0.5, 0: 0 };
    const totalWeight = form.reduce((sum, result) => sum + weights[result], 0);
    return (totalWeight / (form.length * 1)) * 100;
}

function generateKeyFactors(game) {
    return [
        {
            factor: 'Home Form',
            impact: 'Positive',
            description: `${game.homeTeam} has strong recent form`
        },
        {
            factor: 'Goal Scoring',
            impact: 'Positive',
            description: `${game.homeTeam} averaging ${game.stats.homeGoalsFor.toFixed(1)} goals per match`
        },
        {
            factor: 'Defense',
            impact: 'Positive',
            description: `${game.awayTeam} conceding ${game.stats.awayGoalsAgainst.toFixed(1)} goals per match`
        },
        {
            factor: 'Recent Fixtures',
            impact: 'Neutral',
            description: 'Both teams play similarly scheduled fixtures'
        }
    ];
}

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        error: 'Internal server error'
    });
});

app.listen(PORT, () => {
    console.log(`Football Predictor API running on http://localhost:${PORT}`);
});