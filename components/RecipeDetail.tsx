import React, { useState, useEffect } from 'react';
import { Recipe, Comment } from '../types';
import { Clock, Users, ArrowRight, Play, Volume2, Maximize2, Minimize2, Video, MessageCircle, Send, User, RotateCw, Youtube, Leaf, Baby, Utensils, Sparkles, Carrot } from 'lucide-react';
import { generateVideoForRecipe, findYoutubeVideoForRecipe, regenerateRecipeWithoutIngredients } from '../services/geminiService';

interface RecipeDetailProps {
  recipe: Recipe;
  onBack: () => void;
  onUpdateRecipe: (updatedRecipe: Recipe) => void;
}

export const RecipeDetail: React.FC<RecipeDetailProps> = ({ recipe, onBack, onUpdateRecipe }) => {
  const [cookingMode, setCookingMode] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [videoUrl, setVideoUrl] = useState<string | undefined>(recipe.videoUri);
  const [youtubeId, setYoutubeId] = useState<string | undefined>(recipe.youtubeVideoId);
  const [isVideoLoading, setIsVideoLoading] = useState(false);
  const [searchingYoutube, setSearchingYoutube] = useState(false);
  const [missingIngInput, setMissingIngInput] = useState('');
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    const fetchVideo = async () => {
      if (!recipe.youtubeVideoId && !recipe.videoUri) {
        setSearchingYoutube(true);
        const id = await findYoutubeVideoForRecipe(recipe.title);
        if (id) {
          setYoutubeId(id);
          onUpdateRecipe({ ...recipe, youtubeVideoId: id });
        }
        setSearchingYoutube(false);
      }
    };
    fetchVideo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recipe.id]);

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'he-IL';
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleGenerateVeoVideo = async () => {
    const aistudio = (window as any).aistudio;
    if (aistudio) { try { await aistudio.openSelectKey(); } catch (e) { console.error("Key check failed", e); } }
    setIsVideoLoading(true);
    try {
      const url = await generateVideoForRecipe(recipe.title, recipe.imagePromptEn);
      if (url) { setVideoUrl(url); onUpdateRecipe({ ...recipe, videoUri: url }); }
    } catch (error: any) {
        alert("לא הצלחנו לייצר את הסרטון כרגע (ודא שיש לך מפתח API בתשלום).");
    } finally { setIsVideoLoading(false); }
  };

  const handleRegenerate = async () => {
    if (!missingIngInput.trim()) return;
    setIsRegenerating(true);
    try {
      const newRecipe = await regenerateRecipeWithoutIngredients(recipe, missingIngInput);
      onUpdateRecipe(newRecipe);
      setMissingIngInput('');
      setYoutubeId(undefined); setVideoUrl(undefined);
    } catch (error) { alert("לא הצלחנו למצוא תחליף כרגע. נסה שנית."); } finally { setIsRegenerating(false); }
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;
    const comment: Comment = { id: Date.now().toString(), user: 'אורח', text: newComment, date: Date.now() };
    const updatedComments = [...(recipe.comments || []), comment];
    onUpdateRecipe({ ...recipe, comments: updatedComments });
    setNewComment('');
  };

  if (cookingMode) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-900 text-white flex flex-col">
        <div className="p-4 flex justify-between items-center bg-slate-800/50 backdrop-blur">
          <h2 className="text-2xl font-bold text-teal-300">{recipe.title}</h2>
          <button onClick={() => { window.speechSynthesis.cancel(); setCookingMode(false); }} className="p-2 bg-slate-700 rounded-full hover:bg-slate-600"><Minimize2 className="w-6 h-6" /></button>
        </div>
        <div className="flex-1 flex flex-col justify-center items-center p-8 text-center space-y-8 overflow-y-auto">
          <div className="text-teal-400 text-lg font-medium">צעד {activeStep + 1} מתוך {recipe.instructions.length}</div>
          <p className="text-3xl md:text-5xl font-bold leading-tight">{recipe.instructions[activeStep]}</p>
          <button onClick={() => speakText(recipe.instructions[activeStep])} className="p-4 bg-teal-500/20 text-teal-300 rounded-full hover:bg-teal-500/30 transition transform hover:scale-110"><Volume2 className="w-10 h-10" /></button>
        </div>
        <div className="p-6 bg-slate-800 flex justify-between items-center">
          <button disabled={activeStep === 0} onClick={() => setActiveStep(p => p - 1)} className="px-6 py-3 bg-slate-700 rounded-xl disabled:opacity-30 font-bold hover:bg-slate-600 transition">הקודם</button>
          <button disabled={activeStep === recipe.instructions.length - 1} onClick={() => setActiveStep(p => p + 1)} className="px-6 py-3 bg-teal-600 text-white rounded-xl disabled:opacity-30 font-bold hover:bg-teal-500 transition">הבא</button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
      <button onClick={onBack} className="mb-4 flex items-center text-slate-500 hover:text-teal-600 transition font-medium"><ArrowRight className="w-5 h-5 ml-1" />חזרה לתוצאות</button>
      <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100">
        <div className="relative h-72 md:h-[500px] w-full group">
           <img src={recipe.imageUrl} alt={recipe.title} className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105" />
           <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent flex items-end p-8 md:p-12">
             <div className="w-full">
               <h1 className="text-4xl md:text-6xl font-black text-white mb-4 drop-shadow-lg leading-tight">{recipe.title}</h1>
               <div className="flex flex-wrap gap-3 mb-6">
                 <span className={`px-4 py-1.5 rounded-full text-sm font-bold border border-white/30 backdrop-blur-md bg-green-500/80 text-white`}><Utensils className="w-3 h-3 inline-block ml-1" />{recipe.mealSize}</span>
               </div>
             </div>
           </div>
           <button onClick={() => setCookingMode(true)} className="absolute top-6 left-6 bg-teal-500 hover:bg-teal-400 text-white px-6 py-3 rounded-full shadow-xl shadow-teal-500/30 flex items-center transition-all transform hover:scale-105 font-bold"><Maximize2 className="w-5 h-5 ml-2" />מצב בישול</button>
        </div>
        <div className="grid md:grid-cols-3 gap-0">
          <div className="md:col-span-1 bg-gradient-to-b from-teal-50 to-white p-8 md:p-10 border-l border-teal-100">
            <h2 className="text-2xl font-bold text-teal-900 mb-6">מצרכים</h2>
            <ul className="space-y-4">
              {recipe.ingredients.map((ing, idx) => (<li key={idx} className="flex items-start text-slate-700 group"><div className="w-2 h-2 bg-teal-400 rounded-full mt-2.5 ml-3 flex-shrink-0 group-hover:scale-150 transition-transform" /><span className="font-medium">{ing}</span></li>))}
            </ul>
            <div className="mt-10 pt-6 border-t-2 border-dashed border-teal-200">
              <h3 className="text-teal-800 font-bold mb-3 flex items-center text-sm"><RotateCw className="w-4 h-4 ml-1.5" />חסר משהו? נחליף מתכון!</h3>
              <div className="relative">
                <input type="text" value={missingIngInput} onChange={(e) => setMissingIngInput(e.target.value)} placeholder="מה חסר לך?" className="w-full text-sm p-3 pl-10 bg-white border border-teal-200 rounded-xl focus:ring-2 focus:ring-teal-400 outline-none" />
                <button onClick={handleRegenerate} disabled={isRegenerating || !missingIngInput.trim()} className="absolute left-1 top-1 bottom-1 bg-teal-500 text-white px-3 rounded-lg hover:bg-teal-600 disabled:opacity-50 transition-colors flex items-center justify-center"><ArrowRight className="w-4 h-4" /></button>
              </div>
            </div>
          </div>
          <div className="md:col-span-2 p-8 md:p-10 bg-white">
            <div className="mb-10 bg-slate-900 rounded-3xl overflow-hidden shadow-lg relative min-h-[300px] flex items-center justify-center">
              {youtubeId ? ( <iframe className="w-full h-full absolute inset-0" src={`https://www.youtube.com/embed/${youtubeId}`} title="YouTube" frameBorder="0" allowFullScreen></iframe> ) : videoUrl ? ( <video controls className="w-full h-full" autoPlay loop><source src={videoUrl} type="video/mp4" /></video> ) : (
                <div className="text-center p-8 w-full max-w-md">
                   {searchingYoutube ? ( <p className="text-slate-300">מחפש סרטון ביוטיוב...</p> ) : (
                     <>
                        <h3 className="text-white font-bold text-lg mb-2">איך מכינים?</h3>
                        <button onClick={handleGenerateVeoVideo} disabled={isVideoLoading} className="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 text-white px-8 py-3 rounded-full font-bold shadow-lg transition-all disabled:opacity-50 flex items-center mx-auto">{isVideoLoading ? 'מייצר סרטון AI...' : 'צור סרטון AI (Veo)'}</button>
                     </>
                   )}
                </div>
              )}
            </div>
            <h2 className="text-2xl font-bold text-slate-800 mb-8 flex items-center"><span className="w-10 h-10 bg-teal-100 text-teal-600 rounded-xl flex items-center justify-center ml-3"><Play className="w-5 h-5 fill-current" /></span>אופן ההכנה</h2>
            <div className="space-y-8 relative">
              <div className="absolute top-4 bottom-4 right-[19px] w-0.5 bg-slate-100 hidden md:block"></div>
              {recipe.instructions.map((step, idx) => (
                <div key={idx} className="flex gap-6 group relative">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-white border-2 border-slate-200 text-slate-400 font-bold flex items-center justify-center group-hover:border-teal-500 group-hover:bg-teal-500 group-hover:text-white transition-all z-10 shadow-sm">{idx + 1}</div>
                  <div className="bg-slate-50 p-5 rounded-2xl flex-1 group-hover:bg-teal-50/50 transition-colors"><p className="text-slate-700 leading-relaxed text-lg">{step}</p></div>
                </div>
              ))}
            </div>
            <div className="mt-16 pt-10 border-t border-slate-100">
               <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center"><MessageCircle className="w-6 h-6 ml-2 text-teal-500" />מה חושבים על המתכון? ({recipe.comments?.length || 0})</h3>
               <div className="flex gap-3 mb-8">
                 <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center flex-shrink-0"><User className="w-5 h-5 text-slate-400" /></div>
                 <div className="flex-1 flex gap-2">
                   <input type="text" value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder="הוסף תגובה..." className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 focus:outline-none" onKeyDown={(e) => e.key === 'Enter' && handleAddComment()} />
                   <button onClick={handleAddComment} className="bg-teal-50 hover:bg-teal-600 text-white p-3 rounded-xl transition shadow-md"><Send className="w-5 h-5" /></button>
                 </div>
               </div>
               <div className="space-y-6">
                 {recipe.comments && recipe.comments.length > 0 ? (
                   recipe.comments.map((comment) => (
                     <div key={comment.id} className="flex gap-4 animate-in fade-in slide-in-from-bottom-2">
                       <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-400 to-emerald-400 text-white flex items-center justify-center font-bold text-sm shadow-md">{comment.user.charAt(0)}</div>
                       <div><div className="flex items-center gap-2 mb-1"><span className="font-bold text-slate-800">{comment.user}</span></div><p className="text-slate-600 bg-white border border-slate-100 p-3 rounded-2xl rounded-tr-none shadow-sm inline-block">{comment.text}</p></div>
                     </div>
                   ))
                 ) : ( <p className="text-slate-400 text-center py-4 italic">היה הראשון להגיב על מתכון זה!</p> )}
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};