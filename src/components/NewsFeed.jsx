import NewsCard from './NewsCard';

export default function NewsFeed({ news, onLoginRequired }) {
  return (
    <div className="h-full overflow-y-scroll snap-y snap-mandatory scrollbar-none">
      {news.map((item) => (
        <NewsCard key={item.id} news={item} onLoginRequired={onLoginRequired} />
      ))}
    </div>
  );
}