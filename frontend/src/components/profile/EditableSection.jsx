import ProfileCard from './ProfileCard';

export default function EditableSection({
	title,
	icon,
	isEditing = false,
	value,
	onChange,
	renderView,
	renderEdit,
	className,
	theme = 'emerald',
}) {
	return (
		<ProfileCard
			title={title}
			icon={icon}
			className={className}
			theme={theme}
		>
			{isEditing ? (
				<div className="space-y-4">
					{renderEdit({ draft: value, setDraft: onChange })}
				</div>
			) : (
				renderView({ value })
			)}
		</ProfileCard>
	);
}
