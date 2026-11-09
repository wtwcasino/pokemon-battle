
const battleForm = document.getElementById("battle-form");
const pokemon1Input = document.getElementById("pokemon1");
const pokemon2Input = document.getElementById("pokemon2");
const message = document.getElementById("message");
const battleLog = document.getElementById("battle-log");
const battleCount = document.getElementById("battle-count");
const clearAllButton = document.getElementById("clear-all");

function updateBattleCount() {
  const total = battleLog.children.length;
  battleCount.textContent = `${total} battles`;
}

function getPokemon(name) {
  return fetch(`https://pokeapi.co/api/v2/pokemon/${name.toLowerCase()}`)
    .then(response => {
      if (!response.ok) {
        throw new Error(`Pokémon "${name}" was not found.`);
      }
      return response.json();
    });
}

battleForm.addEventListener("submit", function(event) {
    event.preventDefault();

  const name1 = pokemon1Input.value.trim();
  const name2 = pokemon2Input.value.trim();

  message.textContent = "";

  if (!name1 || !name2) {
    message.textContent = "Please enter both Pokémon names.";
    return;
  }

  if (name1.toLowerCase() === name2.toLowerCase()) {
    message.textContent = "Please choose two different Pokémon.";
    return;
  }

  pokemon1Input.value = "";
  pokemon2Input.value = "";

  Promise.all([
    getPokemon(name1),
    getPokemon(name2)
  ])
    .then(pokemon => {
      createBattle(pokemon[0], pokemon[1]);
      message.textContent = "";
    })
    .catch(error => {
      if (error.message.includes("was not found")) {
        message.textContent = error.message;
      } else {
        message.textContent = "Could not reach PokeAPI. Please check your connection.";
      }
    });
});

function createBattle(pokemon1, pokemon2) {
  const total1 = pokemon1.stats.reduce((sum, stat) => sum + stat.base_stat, 0);
  const total2 = pokemon2.stats.reduce((sum, stat) => sum + stat.base_stat, 0);

  const battle = document.createElement("div");
  battle.classList.add("battle");

  const result = document.createElement("h3");

  if (total1 > total2) {
    result.textContent = `${pokemon1.name} wins!`;
  } else if (total2 > total1) {
    result.textContent = `${pokemon2.name} wins!`;
  } else {
    result.textContent = "It's a tie!";
  }

  battle.appendChild(result);

  const pokemonContainer = document.createElement("div");
  pokemonContainer.classList.add("pokemon-container");

  addPokemonDetails(pokemon1, total1, pokemonContainer);
  addPokemonDetails(pokemon2, total2, pokemonContainer);

  battle.appendChild(pokemonContainer);

  const removeButton = document.createElement("button");
  removeButton.textContent = "Remove Battle";

  removeButton.addEventListener("click", function() {
    battle.remove();
    updateBattleCount();
  });

  battle.appendChild(removeButton);
  battleLog.appendChild(battle);

  if (total1 > total2) {
    result.style.color = "green";
  } else if (total2 > total1) {
    result.style.color = "green";
  }

  updateBattleCount();
}

function addPokemonDetails(pokemon, total, container) {
  const details = document.createElement("div");

  const image = document.createElement("img");
  image.setAttribute("src", pokemon.sprites.front_default);
  image.setAttribute("alt", pokemon.name);

  const name = document.createElement("h4");
  name.textContent = pokemon.name;

  const types = document.createElement("p");
  types.textContent = "Types: " + pokemon.types
    .map(type => type.type.name)
    .join(", ");

  const stats = document.createElement("p");
  stats.textContent = `Total Base Stats: ${total}`;

  details.appendChild(image);
  details.appendChild(name);
  details.appendChild(types);
  details.appendChild(stats);

  container.appendChild(details);
}

clearAllButton.addEventListener("click", function() {
  battleLog.replaceChildren();
  message.textContent = "";
  updateBattleCount();
});
