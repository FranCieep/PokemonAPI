import { Routes } from '@angular/router';
import { Home } from './componentes/home/home';
import { Pokemons } from './componentes/pokemons/pokemons';
import { Pokemon } from './componentes/pokemon/pokemon';

export const routes: Routes = [
    {path: '', redirectTo: "/home", pathMatch: 'full'},
    {path: 'home', component: Home},
    {path: 'pokemons', component: Pokemons},
    {path: 'pokemon/:id', component: Pokemon}
];
