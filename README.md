npm init -y

npx tsc --init

i installed requierd package for server.
npm i express pg bcrypt jsonwebtoken dotenv cors

then i install types for all package those arnt suppor typescript by default.
npm i -D typescript tsx tsup @types/node @types/express @types/pg @types/bcrypt @types/jsonwebtoken @types/cors

then i create folder structure ...

then setup .env file with all secret things like jwt secret and neon db connection string. then  env.ts for configaration .env then we connect db and create db tables schema in db.ts file with pg .