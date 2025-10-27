<?php

namespace App\Services;

use App\Models\Task;
use Illuminate\Database\Eloquent\Collection;

class TaskService
{
    /**
     * Get all pending tasks.
     *
     * @return Collection
     */
    public static function getAllPending(): Collection
    {
        return Task::where('status', 'pending')->get();
    }

    /**
     * Get all completed tasks.
     *
     * @return Collection
     */
    public static function getAllCompleted(): Collection
    {
        return Task::where('status', 'completed')->get();
    }

    /**
     * Count tasks by status.
     *
     * @param string $status
     * @return int
     */
    public static function countByStatus(string $status): int
    {
        return Task::where('status', $status)->count();
    }

    /**
     * Get tasks paginated.
     *
     * @param int $perPage
     * @return \Illuminate\Contracts\Pagination\LengthAwarePaginator
     */
    public static function getPaginated(int $perPage = 10)
    {
        return Task::orderBy('created_at', 'desc')->paginate($perPage);
    }

    /**
     * Get overdue tasks.
     *
     * @return Collection
     */
    public static function getOverdue(): Collection
    {
        return Task::where('due_date', '<', now())
            ->where('status', '!=', 'completed')
            ->get();
    }

    /**
     * Mark task as completed.
     *
     * @param int $taskId
     * @return bool
     */
    public static function markAsCompleted(int $taskId): bool
    {
        $task = Task::find($taskId);
        if (!$task) {
            return false;
        }

        $task->status = 'completed';
        return $task->save();
    }

    /**
     * Get task statistics.
     *
     * @return array
     */
    public static function getStatistics(): array
    {
        return [
            'total' => Task::count(),
            'pending' => Task::where('status', 'pending')->count(),
            'in_progress' => Task::where('status', 'in_progress')->count(),
            'completed' => Task::where('status', 'completed')->count(),
            'overdue' => Task::where('due_date', '<', now())
                ->where('status', '!=', 'completed')
                ->count(),
        ];
    }
}
