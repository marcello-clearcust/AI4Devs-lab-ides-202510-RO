import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Button,
  Paper,
  Card,
  CardContent,
} from '@mui/material';
import { PersonAdd, People, Assessment, Logout } from '@mui/icons-material';
import { logout } from '../../utils/auth';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <Container maxWidth="lg" className="dashboard-container">
      <Box className="dashboard-header" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h3" component="h1" className="dashboard-title">
          Dashboard del Reclutador
        </Typography>
        <Button
          variant="outlined"
          color="secondary"
          startIcon={<Logout />}
          onClick={handleLogout}
        >
          Cerrar Sesión
        </Button>
      </Box>

      <Box sx={{ mb: 3 }}>
        <Button
          variant="contained"
          color="primary"
          size="large"
          startIcon={<PersonAdd />}
          onClick={() => navigate('/candidates/add')}
          className="add-candidate-button"
          aria-label="Añadir nuevo candidato"
        >
          Añadir Candidato
        </Button>
      </Box>

      <Box 
        className="dashboard-stats" 
        sx={{ 
          display: 'grid', 
          gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
          gap: 3 
        }}
      >
        <Card>
          <CardContent>
            <Box className="stat-card">
              <People className="stat-icon" />
              <Typography variant="h4" component="div">
                --
              </Typography>
              <Typography color="text.secondary">
                Total Candidatos
              </Typography>
            </Box>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Box className="stat-card">
              <Assessment className="stat-icon" />
              <Typography variant="h4" component="div">
                --
              </Typography>
              <Typography color="text.secondary">
                En Proceso
              </Typography>
            </Box>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Box className="stat-card">
              <PersonAdd className="stat-icon" />
              <Typography variant="h4" component="div">
                --
              </Typography>
              <Typography color="text.secondary">
                Nuevos Hoy
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Box>

      <Paper elevation={2} className="candidates-list-section" sx={{ mt: 4 }}>
        <Box className="section-header">
          <Typography variant="h5" component="h2">
            Lista de Candidatos
          </Typography>
        </Box>
        <Box className="placeholder-content">
          <Typography variant="body1" color="text.secondary">
            La lista de candidatos aparecerá aquí una vez que se implemente la funcionalidad de visualización.
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default Dashboard;

