import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { Pokemons } from '../common/pokemon-interface';

@Injectable({
  providedIn: 'root',
})
export class PokemonService {
  private baseUrl = 'https://pokeapi.co/api/v2/pokemon';
  private limit = 20;
  
  pokemons = signal<Pokemons[]>([]);
  allPokemons = signal<Pokemons[]>([]);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  currentPage = signal<number>(1);
  totalPokemons = signal<number>(0);
  searchTerm = signal<string>('');
  spriteType = signal<string>('official-artwork');
  
  selectedPokemon = signal<any>(null);
  loadingDetail = signal<boolean>(false);

  constructor(private http: HttpClient) {
    console.log('PokemonService inicializado');
    this.loadAllPokemons();
  }

  loadAllPokemons() {
    if (this.allPokemons().length > 0) return;
    
    this.http.get<{ count: number, results: Pokemons[] }>(`${this.baseUrl}?limit=10000`).subscribe({
      next: (data) => {
        this.allPokemons.set(data.results);
        this.totalPokemons.set(data.count);
      },
      error: (err) => {
        console.error('Error al cargar todos los pokémons:', err);
      }
    });
  }
  
  loadPokemons(page: number = 1) {
    const offset = (page - 1) * this.limit;
    console.log('Cargando pokémons, página:', page);
    this.loading.set(true);
    this.error.set(null);
    this.currentPage.set(page);
    
    if (this.searchTerm()) {
      this.filterPokemons();
      return;
    }
    
    this.http.get<{ count: number, results: Pokemons[] }>(`${this.baseUrl}?limit=${this.limit}&offset=${offset}`).subscribe({
      next: (data) => {
        console.log('Pokémons cargados:', data.results.length);
        this.pokemons.set(data.results);
        this.totalPokemons.set(data.count);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error al cargar pokémons:', err);
        this.error.set('Error al cargar los Pokémon');
        this.loading.set(false);
      }
    });
  }
  
  filterPokemons() {
    const term = this.searchTerm().toLowerCase();
    const filtered = this.allPokemons().filter(p => 
      p.name.toLowerCase().includes(term)
    );
    
    const startIndex = (this.currentPage() - 1) * this.limit;
    const endIndex = startIndex + this.limit;
    
    this.pokemons.set(filtered.slice(startIndex, endIndex));
    this.totalPokemons.set(filtered.length);
    this.loading.set(false);
  }
  
  searchPokemons(term: string) {
    this.searchTerm.set(term);
    this.currentPage.set(1);
    this.loading.set(true);
    
    if (!term) {
      this.loadPokemons(1);
      return;
    }
    
    if (this.allPokemons().length === 0) {
      this.loadAllPokemons();
      setTimeout(() => this.filterPokemons(), 500);
    } else {
      this.filterPokemons();
    }
  }
  
  getTotalPages(): number {
    return Math.ceil(this.totalPokemons() / this.limit);
  }
  
  setSpriteType(type: string) {
    this.spriteType.set(type);
  }
  
  loadPokemonDetail(id: string) {
    console.log('Cargando detalle del pokémon:', id);
    this.loadingDetail.set(true);
    
    this.http.get<any>(`${this.baseUrl}/${id}`).subscribe({
      next: (pokemon) => {
        // Cargar también la especie para obtener la descripción
        this.http.get<any>(pokemon.species.url).subscribe({
          next: (species) => {
            const description = species.flavor_text_entries.find(
              (entry: any) => entry.language.name === 'es'
            )?.flavor_text || species.flavor_text_entries.find(
              (entry: any) => entry.language.name === 'en'
            )?.flavor_text || 'No hay descripción disponible';
            
            this.selectedPokemon.set({
              ...pokemon,
              description: description.replace(/\f/g, ' ')
            });
            this.loadingDetail.set(false);
          }
        });
      },
      error: (err) => {
        console.error('Error al cargar detalle:', err);
        this.loadingDetail.set(false);
      }
    });
  }

}
