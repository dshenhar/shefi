import React from 'react';
import { Recipe } from '../types';
import { Clock, BarChart, Heart, Star } from 'lucide-react';

interface RecipeCardProps {
  recipe: Recipe;
  onClick: () => void;
  onToggleFavorite: (e: React.MouseEvent) => void;
}

export const RecipeCard: React.FC<RecipeCardProps> = ({ recipe, onClick, onToggleFavorite }) => {
  return (
    <div onClick={onClick} className="bg-white rounded-[2rem] shadow-lg hover:shadow-2xl transition-all duration-300 cursor-pointer overflow-hidden border-2 border-white hover:border-teal-200 group flex flex-col h-full transform hover:-translate-y-2">
      <div className="relative h-56 overflow-hidden">
        <img src={recipe.imageUrl} alt={recipe.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-60"></div>
        <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold text-teal-700 shadow-md flex items-center border border-teal-100"><Star className="w-3.5 h-3.5 mr-1 fill-yellow-400 text-yellow-400" />{recipe.matchScore}% התאמה</div>
        <button onClick={onToggleFavorite} className="absolute top-4 right-4 p-2.5 bg-white/90 backdrop-blur-md rounded-full hover:bg-rose-50 text-slate-300 hover:text-rose-500 transition-all shadow-md group-hover:shadow-lg"><Heart className={`w-5 h-5 transition-colors duration-300 ${recipe.isFavorite ? 'fill-rose-500 text-rose-500' : ''}`} /></button>
      </div>
      <div className="p-6 flex flex-col flex-1 bg-gradient-to-b from-white to-slate-50">
        <h3 className="text-2xl font-black text-slate-800 mb-2 leading-tight tracking-tight group-hover:text-teal-600 transition-colors">{recipe.title}</h3>
        <p className="text-slate-500 text-sm line-clamp-2 mb-6 flex-1 font-light leading-relaxed">{recipe.description}</p>
        <div className="flex items-center justify-between text-xs font-medium pt-4 border-t border-slate-100">
          <div className="flex items-center text-purple-600 bg-purple-50 px-2.5 py-1.5 rounded-lg"><Clock className="w-3.5 h-3.5 ml-1.5" />{recipe.prepTime}</div>
          <div className="flex items-center text-orange-600 bg-orange-50 px-2.5 py-1.5 rounded-lg"><BarChart className="w-3.5 h-3.5 ml-1.5" />{recipe.difficulty}</div>
        </div>
      </div>
    </div>
  );
};