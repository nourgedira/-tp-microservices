const express = require('express');
const cors = require('cors');
const fs = require('fs');
const { ApolloServer } = require('@apollo/server');
const { expressMiddleware } = require('@as-integrations/express4');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const resolvers = require('./resolvers');

const app = express();
const typeDefs = fs.readFileSync('./schema.gql', 'utf8');

// 1. Configurer le loader pour correspondre aux microservices
const loaderOptions = {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
};

const movieProto = grpc.loadPackageDefinition(
  protoLoader.loadSync('movie.proto', loaderOptions)
).movie;

const tvShowProto = grpc.loadPackageDefinition(
  protoLoader.loadSync('tvShow.proto', loaderOptions)
).tvShow;

const server = new ApolloServer({ typeDefs, resolvers });

async function start() {
  await server.start();
  app.use('/graphql', cors(), express.json(), expressMiddleware(server));

  // --- ROUTES REST POUR LES FILMS ---

  // Liste de tous les films
  app.get('/movies', (req, res) => {
    const client = new movieProto.MovieService('localhost:50051', grpc.credentials.createInsecure());
    client.searchMovies({}, (err, response) => {
      if (err) return res.status(500).json(err);
      res.json(response.movies);
    });
  });

  // RÉCUPÉRER UN FILM PAR ID (Celle qui manquait !)
  app.get('/movies/:id', (req, res) => {
    const client = new movieProto.MovieService('localhost:50051', grpc.credentials.createInsecure());
    const id = req.params.id; // Récupère le "1" de l'URL
    client.getMovie({ movie_id: id }, (err, response) => {
      if (err) return res.status(500).json(err);
      res.json(response.movie);
    });
  });

  // --- ROUTES REST POUR LES SÉRIES ---

  app.get('/tvshows', (req, res) => {
    const client = new tvShowProto.TVShowService('localhost:50052', grpc.credentials.createInsecure());
    client.searchTvshows({}, (err, response) => {
      if (err) return res.status(500).json(err);
      res.json(response.tv_shows);
    });
  });

  // RÉCUPÉRER UNE SÉRIE PAR ID
  app.get('/tvshows/:id', (req, res) => {
    const client = new tvShowProto.TVShowService('localhost:50052', grpc.credentials.createInsecure());
    const id = req.params.id;
    client.getTvshow({ tv_show_id: id }, (err, response) => {
      if (err) return res.status(500).json(err);
      res.json(response.tv_show);
    });
  });

  app.listen(3000, () => {
    console.log("API Gateway running on port 3000");
  });
}

start();