import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PokemonService } from '../../service/pokemon-service';

@Component({
  selector: 'app-pokemons',
  imports: [CommonModule],
  templateUrl: './pokemons.html',
  styleUrl: './pokemons.css',
})
export class Pokemons implements OnInit {
  constructor(
    public pokemonService: PokemonService,
    private router: Router
  ) {
    console.log('Componente Pokemons inicializado');
  }

  ngOnInit() {
    console.log('ngOnInit - Iniciando carga');
    this.pokemonService.loadPokemons(1);
  }

  getPokemonImage(url: string): string {
    const id = url.split('/').filter(Boolean).pop();
    const spriteType = this.pokemonService.spriteType();
    
    switch(spriteType) {
      case 'official-artwork':
        return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
      case 'default':
        return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;
      case 'gen1':
        return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-i/red-blue/${id}.png`;
      case 'gen2':
        return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-ii/crystal/${id}.png`;
      case 'gen3':
        return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-iii/emerald/${id}.png`;
      case 'gen5-animated':
        return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/${id}.gif`;
      default:
        return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${id}.png`;
    }
  }
  
  getPokemonId(url: string): string {
    return url.split('/').filter(Boolean).pop() || '';
  }
  
  viewPokemon(url: string) {
    const id = this.getPokemonId(url);
    this.router.navigate(['/pokemon', id]);
  }
  
  changePage(page: number) {
    if (page >= 1 && page <= this.pokemonService.getTotalPages()) {
      this.pokemonService.loadPokemons(page);
      window.scrollTo(0, 0);
    }
  }
  
  getPages(): number[] {
    const totalPages = this.pokemonService.getTotalPages();
    const currentPage = this.pokemonService.currentPage();
    const pages: number[] = [];
    
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    
    return pages;
  }
  
  onSearch(event: Event) {
    const input = event.target as HTMLInputElement;
    this.pokemonService.searchPokemons(input.value);
  }
  
  clearSearch() {
    this.pokemonService.searchPokemons('');
  }
  
  changeSpriteType(event: Event) {
    const select = event.target as HTMLSelectElement;
    this.pokemonService.setSpriteType(select.value);
  }

  goBack() {
    this.router.navigate(['/home']);
  }
}
