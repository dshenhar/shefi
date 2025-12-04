import React, { useState } from 'react';
import { generateRecipes } from './services/geminiService';
import { Recipe, ViewState, RecipePreferences } from './types';
import { IngredientInput } from './components/IngredientInput';
import { RecipeCard } from './components/RecipeCard';
import { RecipeDetail } from './components/RecipeDetail';
import { Chatbot } from './components/Chatbot';
import { ChefHat, Heart, Home, Info, Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('HOME');
  const [ingredients, setIngredients] = useState<string[]>([]);
  const [preferences, setPreferences] = useState<RecipePreferences>({});
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);

  const handleSearch = async () => {
    setIsLoading(true);
    try {
      const generated = await generateRecipes(ingredients, preferences);
      setRecipes(generated);
    } catch (error) { alert("אירעה שגיאה בחיפוש המתכונים. נסה שנית."); } finally { setIsLoading(false); }
  };

  const toggleFavorite = (recipe: Recipe) => {
    const newFavs = new Set(favorites);
    if (newFavs.has(recipe.id)) { newFavs.delete(recipe.id); recipe.isFavorite = false; } else { newFavs.add(recipe.id); recipe.isFavorite = true; }
    setFavorites(newFavs);
  };

  const handleUpdateRecipe = (updated: Recipe) => { setSelectedRecipe(updated); setRecipes(prev => prev.map(r => r.id === updated.id ? updated : r)); };

  const renderContent = () => {
    if (view === 'RECIPE_DETAIL' && selectedRecipe) { return <RecipeDetail recipe={selectedRecipe} onBack={() => setView('HOME')} onUpdateRecipe={handleUpdateRecipe} />; }
    if (view === 'ABOUT') {
      return (
        <div className="max-w-2xl mx-auto text-center animate-in fade-in zoom-in duration-500">
          <div className="bg-white rounded-[3rem] p-12 shadow-2xl border border-white/50 relative overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-teal-400 via-purple-400 to-rose-400"></div>
             <div className="mb-8 inline-block p-6 bg-teal-50 rounded-full text-teal-600"><ChefHat className="w-16 h-16" /></div>
             <h2 className="text-4xl font-black text-slate-800 mb-6">על האפליקציה</h2>
             <p className="text-lg text-slate-600 leading-relaxed mb-10">ברוכים הבאים לשפי (Shefi)! המקום בו המצרכים שיש לכם בבית הופכים לארוחות מלכים.</p>
             <div className="bg-slate-50 rounded-2xl p-8 transform rotate-1 hover:rotate-0 transition duration-300 border border-slate-100">
                <p className="font-bold text-slate-800 text-lg mb-2">✨ יוצרות האפליקציה ✨</p>
                <p className="text-xl font-medium text-transparent bg-clip-text bg-gradient-to-r from-teal-500 to-purple-600">כל הזכויות שמורות לגפן, רוני וקמה המלכות👑</p>
             </div>
          </div>
        </div>
      );
    }
    if (view === 'FAVORITES') {
        const favRecipes = recipes.filter(r => favorites.has(r.id));
        return (
            <div className="max-w-7xl mx-auto">
                <h2 className="text-3xl font-black text-slate-800 mb-8 flex items-center"><Heart className="w-8 h-8 ml-3 text-rose-500 fill-current" />המועדפים שלי</h2>
                {favRecipes.length === 0 ? (
                    <div className="text-center py-24 text-slate-400 bg-white rounded-[2rem] shadow-sm border border-dashed border-slate-200"><Heart className="w-16 h-16 mx-auto mb-4 text-slate-200" /><p className="text-xl">עדיין לא סימנת מתכונים אהובים.</p></div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">{favRecipes.map(recipe => (<RecipeCard key={recipe.id} recipe={recipe} onClick={() => { setSelectedRecipe(recipe); setView('RECIPE_DETAIL'); }} onToggleFavorite={(e) => { e.stopPropagation(); toggleFavorite(recipe); }} />))}</div>
                )}
            </div>
        )
    }
    return (
      <div className="space-y-12 pb-12">
        <section className="text-center space-y-6 pt-12 pb-8">
          <div className="inline-flex items-center bg-white px-4 py-2 rounded-full shadow-sm text-sm font-bold text-teal-600 mb-4 animate-bounce"><Sparkles className="w-4 h-4 ml-2" />הפתרון המושלם לבישול ביתי</div>
          <h1 className="text-5xl md:text-7xl font-black text-slate-800 tracking-tight leading-tight">מה מבשלים <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-blue-500">היום?</span></h1>
          <p className="text-xl text-slate-500 max-w-2xl mx-auto font-light">שפי יעזור לכם להפוך את המצרכים במקרר למנות גורמה, עם תמונות מרהיבות וסרטוני הדרכה.</p>
        </section>
        <IngredientInput ingredients={ingredients} setIngredients={setIngredients} preferences={preferences} setPreferences={setPreferences} onSearch={handleSearch} isLoading={isLoading} />
        {recipes.length > 0 && (
          <div className="max-w-7xl mx-auto pt-10 animate-in slide-in-from-bottom-10 fade-in duration-700">
            <h2 className="text-3xl font-black text-slate-800 mb-8 flex items-center"><span className="bg-teal-100 p-2 rounded-lg ml-3 text-2xl">🧁</span>מתכונים שנבחרו עבורך</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {recipes.map(recipe => (<RecipeCard key={recipe.id} recipe={{...recipe, isFavorite: favorites.has(recipe.id)}} onClick={() => { setSelectedRecipe(recipe); setView('RECIPE_DETAIL'); }} onToggleFavorite={(e) => { e.stopPropagation(); toggleFavorite(recipe); }} />))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen pb-20 bg-[#F8FAFC] selection:bg-teal-100 selection:text-teal-900">
      <div className="fixed top-0 left-0 w-full h-[500px] bg-gradient-to-b from-teal-50/50 to-transparent -z-10"></div>
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-white/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div onClick={() => setView('HOME')} className="flex items-center cursor-pointer group">
            <div className="bg-gradient-to-br from-teal-400 to-teal-600 p-2.5 rounded-2xl text-white mr-3 shadow-lg shadow-teal-500/20 transition-transform group-hover:rotate-12"><ChefHat className="w-7 h-7" /></div>
            <span className="text-3xl font-black text-slate-800 tracking-tight">שפי</span>
          </div>
          <nav className="flex space-x-3 space-x-reverse bg-slate-100/50 p-1.5 rounded-2xl backdrop-blur-md">
            <button onClick={() => setView('HOME')} className={`p-3 rounded-xl transition-all duration-300 flex items-center gap-2 ${view === 'HOME' ? 'bg-white text-teal-600 shadow-md font-bold' : 'text-slate-500 hover:bg-white/50'}`}><Home className="w-5 h-5" /><span className="hidden md:inline">ראשי</span></button>
            <button onClick={() => setView('FAVORITES')} className={`p-3 rounded-xl transition-all duration-300 flex items-center gap-2 ${view === 'FAVORITES' ? 'bg-white text-rose-500 shadow-md font-bold' : 'text-slate-500 hover:bg-white/50'}`}><Heart className="w-5 h-5" /><span className="hidden md:inline">מועדפים</span></button>
            <button onClick={() => setView('ABOUT')} className={`p-3 rounded-xl transition-all duration-300 flex items-center gap-2 ${view === 'ABOUT' ? 'bg-white text-purple-600 shadow-md font-bold' : 'text-slate-500 hover:bg-white/50'}`}><Info className="w-5 h-5" /><span className="hidden md:inline">אודות</span></button>
          </nav>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">{renderContent()}</main>
      <footer className="mt-12 py-8 text-center text-slate-400 text-sm"><p>כל הזכויות שמורות לגפן, רוני וקמה המלכות👑</p></footer>
      <Chatbot />
    </div>
  );
};
export default App;