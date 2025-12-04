import React, { useState } from 'react';
import { X, Plus, Sparkles, Leaf, Baby, Utensils } from 'lucide-react';
import { RecipePreferences } from '../types';

interface IngredientInputProps {
  ingredients: string[];
  setIngredients: React.Dispatch<React.SetStateAction<string[]>>;
  preferences: RecipePreferences;
  setPreferences: React.Dispatch<React.SetStateAction<RecipePreferences>>;
  onSearch: () => void;
  isLoading: boolean;
}

export const IngredientInput: React.FC<IngredientInputProps> = ({ ingredients, setIngredients, preferences, setPreferences, onSearch, isLoading }) => {
  const [inputValue, setInputValue] = useState('');
  const addIngredient = () => {
    if (inputValue.trim() && !ingredients.includes(inputValue.trim())) {
      setIngredients([...ingredients, inputValue.trim()]);
      setInputValue('');
    }
  };
  const removeIngredient = (ing: string) => { setIngredients(ingredients.filter(i => i !== ing)); };
  const handleKeyDown = (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addIngredient(); } };
  const togglePreference = (key: keyof RecipePreferences, value: any) => { setPreferences(prev => ({ ...prev, [key]: prev[key] === value ? undefined : value })); };

  return (
    <div className="w-full max-w-2xl mx-auto bg-white p-6 md:p-8 rounded-[2.5rem] shadow-2xl shadow-teal-100/50 border border-white relative overflow-hidden group">
      <div className="absolute -top-20 -right-20 w-40 h-40 bg-teal-100 rounded-full blur-3xl opacity-50 group-hover:opacity-70 transition duration-700"></div>
      <h2 className="text-2xl font-black text-center text-slate-800 mb-6 relative z-10 flex items-center justify-center gap-2">מה יש במקרר היום? <span className="text-3xl">🍳</span></h2>
      <div className="relative mb-6 z-10">
        <input type="text" value={inputValue} onChange={(e) => setInputValue(e.target.value)} onKeyDown={handleKeyDown} onBlur={addIngredient} placeholder="הקלד מצרך ולחץ אנטר (לדוגמה: עגבניה, בצל...)" className="w-full bg-slate-50 border-2 border-slate-100 text-slate-800 text-lg rounded-2xl px-6 py-5 pl-14 focus:outline-none focus:border-teal-400 focus:bg-white focus:ring-4 focus:ring-teal-100 transition-all placeholder:text-slate-400 shadow-inner" />
        <button onClick={addIngredient} className="absolute left-3 top-3 bottom-3 aspect-square bg-teal-100 text-teal-600 rounded-xl hover:bg-teal-500 hover:text-white transition-all flex items-center justify-center"><Plus className="w-6 h-6" /></button>
      </div>
      <div className="flex flex-wrap gap-2 mb-8 min-h-[2rem] z-10 relative">
        {ingredients.map((ing) => (
          <div key={ing} className="bg-gradient-to-r from-teal-400 to-teal-500 text-white pl-2 pr-4 py-2 rounded-full flex items-center shadow-lg shadow-teal-500/20 animate-in zoom-in duration-200">
            <span className="font-bold text-sm">{ing}</span>
            <button onClick={() => removeIngredient(ing)} className="mr-2 bg-white/20 hover:bg-white/40 rounded-full p-1 transition"><X className="w-3 h-3" /></button>
          </div>
        ))}
      </div>
      <div className="mb-8 relative z-10">
          <p className="text-slate-500 text-sm font-bold mb-3 flex items-center"><Sparkles className="w-4 h-4 ml-1.5" />סינון לפי העדפות:</p>
          <div className="flex flex-wrap gap-2">
              <button onClick={() => togglePreference('mealSize', 'ארוחה גדולה')} className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center transition-all ${preferences.mealSize === 'ארוחה גדולה' ? 'bg-orange-100 border-orange-300 text-orange-700' : 'bg-slate-50 border-slate-100 text-slate-500 hover:bg-slate-100'}`}><Utensils className="w-3 h-3 ml-1.5" /> ארוחה גדולה</button>
              <button onClick={() => togglePreference('isVegan', true)} className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center transition-all ${preferences.isVegan ? 'bg-green-100 border-green-300 text-green-700' : 'bg-slate-50 border-slate-100 text-slate-500 hover:bg-slate-100'}`}><Leaf className="w-3 h-3 ml-1.5" /> טבעוני</button>
              <button onClick={() => togglePreference('kidFriendly', true)} className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center transition-all ${preferences.kidFriendly ? 'bg-blue-100 border-blue-300 text-blue-700' : 'bg-slate-50 border-slate-100 text-slate-500 hover:bg-slate-100'}`}><Baby className="w-3 h-3 ml-1.5" /> לילדים</button>
          </div>
      </div>
      <button onClick={onSearch} disabled={isLoading || ingredients.length === 0} className={`w-full py-5 rounded-2xl text-xl font-black text-white shadow-xl flex items-center justify-center transition-all duration-300 transform relative overflow-hidden group/btn ${isLoading || ingredients.length === 0 ? 'bg-slate-200 cursor-not-allowed text-slate-400 shadow-none' : 'bg-gradient-to-r from-teal-500 to-blue-500 hover:from-teal-400 hover:to-blue-400 hover:shadow-teal-500/40 hover:-translate-y-1'}`}>
        <span className="relative z-10 flex items-center">{isLoading ? 'שפי חושב...' : 'מצא לי מתכון מנצח'}</span>
      </button>
    </div>
  );
};